/**
 * Live contract test — runs against the deployed Nile testnet contract.
 * Tests both splitPayment (TRX) and verifies the 99/1 split.
 *
 * Usage: node scripts/test-live.js
 */

const { TronWeb } = require('tronweb');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const CONTRACT_ADDRESS  = 'TTELrhq1XwY8YpcGnTbkx3yoG12GHLKrLq';
const PLATFORM_WALLET   = 'THcfsWPwLdsWtqdkp3CJhTR5bnKsoGcP51';
const PRIVATE_KEY       = process.env.TRON_DEPLOYER_PRIVATE_KEY;

// A fresh throwaway merchant wallet (we just read its balance change)
const MERCHANT_ADDRESS  = 'TPzB7cRNzFofbecBC2e76udkK7f2rBLdU7';

const POLL_INTERVAL_MS  = 2_000;
const POLL_MAX          = 20;

const TRX = (n) => BigInt(Math.round(n * 1_000_000));

let passed = 0;
let failed = 0;

function ok(label) {
  console.log(`  ✅ PASS  ${label}`);
  passed++;
}
function fail(label, detail) {
  console.log(`  ❌ FAIL  ${label}`);
  if (detail) console.log(`         → ${detail}`);
  failed++;
}

async function waitForTx(tronWeb, txId) {
  for (let i = 0; i < POLL_MAX; i++) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    const tx = await tronWeb.trx.getTransaction(txId);
    if (tx && tx.ret && tx.ret[0]) {
      if (tx.ret[0].contractRet === 'SUCCESS') return tx;
      throw new Error(`Transaction failed on-chain: ${tx.ret[0].contractRet}`);
    }
  }
  throw new Error(`Tx ${txId} not confirmed after ${POLL_MAX * POLL_INTERVAL_MS / 1000}s`);
}

// TronWeb v6 getBalance() returns stale data on Nile — query the REST API directly
async function getBalance(tronWeb, address) {
  const res  = await fetch(`https://nile.trongrid.io/v1/accounts/${address}`);
  const json = await res.json();
  return BigInt(json.data?.[0]?.balance ?? 0);
}

async function main() {
  const tronWeb = new TronWeb({
    fullHost:   'https://nile.trongrid.io',
    privateKey: PRIVATE_KEY
  });

  const deployerAddress = tronWeb.address.fromPrivateKey(PRIVATE_KEY);

  console.log('\n══════════════════════════════════════════════════════');
  console.log('  AurasPaySplitterTron — Live Contract Test (Nile)');
  console.log('══════════════════════════════════════════════════════');
  console.log(`  Contract:  ${CONTRACT_ADDRESS}`);
  console.log(`  Payer:     ${deployerAddress}`);
  console.log(`  Merchant:  ${MERCHANT_ADDRESS}`);
  console.log(`  Platform:  ${PLATFORM_WALLET}`);
  console.log('──────────────────────────────────────────────────────\n');

  const { abi } = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../backend/abi/AurasPaySplitterTron.json'), 'utf8')
  );
  const contract = await tronWeb.contract(abi).at(CONTRACT_ADDRESS);

  // ── Test 1: Read immutable state ──────────────────────────────────────────
  console.log('[ 1 ] Reading on-chain constants...');
  const storedPlatform = await contract.platformWallet().call();
  const feeBps         = await contract.FEE_BPS().call();
  const bpsDenom       = await contract.BPS_DENOMINATOR().call();

  const platformHex = tronWeb.address.toHex(PLATFORM_WALLET).toLowerCase();
  storedPlatform.toLowerCase() === platformHex
    ? ok(`platformWallet = ${tronWeb.address.fromHex(storedPlatform)} ✓`)
    : fail('platformWallet mismatch', `got ${storedPlatform}`);

  feeBps.toString() === '100'
    ? ok(`FEE_BPS = ${feeBps} (1%) ✓`)
    : fail('FEE_BPS wrong', `got ${feeBps}`);

  bpsDenom.toString() === '10000'
    ? ok(`BPS_DENOMINATOR = ${bpsDenom} ✓`)
    : fail('BPS_DENOMINATOR wrong', `got ${bpsDenom}`);

  // ── Test 2: splitPayment — 100 TRX round number ───────────────────────────
  console.log('\n[ 2 ] splitPayment — 100 TRX (round number)...');
  {
    const amount          = TRX(100);
    const expectedMerchant = (amount * 9900n) / 10000n; // 99_000_000 SUN
    const expectedPlatform = amount - expectedMerchant;  //  1_000_000 SUN

    const merchantBefore = await getBalance(tronWeb, MERCHANT_ADDRESS);
    const platformBefore = await getBalance(tronWeb, PLATFORM_WALLET);

    const txId = await contract.splitPayment(MERCHANT_ADDRESS).send({
      callValue: amount.toString(),
      shouldPollResponse: false
    });
    console.log(`  TX: ${txId}`);
    await waitForTx(tronWeb, txId);
    await new Promise(r => setTimeout(r, 4_000)); // let Nile sync balances

    const merchantGot = (await getBalance(tronWeb, MERCHANT_ADDRESS)) - merchantBefore;
    const platformGot = (await getBalance(tronWeb, PLATFORM_WALLET)) - platformBefore;

    merchantGot === expectedMerchant
      ? ok(`Merchant received ${merchantGot} SUN = ${Number(merchantGot)/1e6} TRX (99%) ✓`)
      : fail(`Merchant amount wrong`, `expected ${expectedMerchant}, got ${merchantGot}`);

    platformGot === expectedPlatform
      ? ok(`Platform received ${platformGot} SUN = ${Number(platformGot)/1e6} TRX (1%) ✓`)
      : fail(`Platform amount wrong`, `expected ${expectedPlatform}, got ${platformGot}`);

    merchantGot + platformGot === amount
      ? ok(`No dust lost: ${merchantGot} + ${platformGot} = ${amount} SUN ✓`)
      : fail(`Dust lost`, `${merchantGot} + ${platformGot} ≠ ${amount}`);
  }

  // ── Test 3: splitPayment — odd amount (rounding) ─────────────────────────
  console.log('\n[ 3 ] splitPayment — 1337 SUN (rounding check)...');
  {
    const amount          = 1337n;
    // Contract calculates platform first (floors 1%), merchant gets remainder
    // This matches Ethereum contract: platformAmount = floor(amount * 100 / 10000)
    const expectedPlatform = (amount * 100n) / 10000n; // floor(13.37) = 13
    const expectedMerchant = amount - expectedPlatform;  // remainder → 1324

    const merchantBefore = await getBalance(tronWeb, MERCHANT_ADDRESS);
    const platformBefore = await getBalance(tronWeb, PLATFORM_WALLET);

    const txId = await contract.splitPayment(MERCHANT_ADDRESS).send({
      callValue: amount.toString(),
      shouldPollResponse: false
    });
    console.log(`  TX: ${txId}`);
    await waitForTx(tronWeb, txId);
    await new Promise(r => setTimeout(r, 4_000)); // let Nile sync balances

    const merchantGot = (await getBalance(tronWeb, MERCHANT_ADDRESS)) - merchantBefore;
    const platformGot = (await getBalance(tronWeb, PLATFORM_WALLET)) - platformBefore;

    merchantGot === expectedMerchant
      ? ok(`Merchant received ${merchantGot} SUN (99% floor) ✓`)
      : fail(`Merchant amount wrong`, `expected ${expectedMerchant}, got ${merchantGot}`);

    platformGot === expectedPlatform
      ? ok(`Platform received ${platformGot} SUN (1% + rounding dust) ✓`)
      : fail(`Platform amount wrong`, `expected ${expectedPlatform}, got ${platformGot}`);

    merchantGot + platformGot === amount
      ? ok(`No dust lost: ${merchantGot} + ${platformGot} = ${amount} SUN ✓`)
      : fail(`Dust lost`, `${merchantGot} + ${platformGot} ≠ ${amount}`);
  }

  // ── Test 4: Zero amount reverts ───────────────────────────────────────────
  console.log('\n[ 4 ] splitPayment — zero amount (must revert)...');
  {
    try {
      await contract.splitPayment(MERCHANT_ADDRESS).send({
        callValue: '0', shouldPollResponse: true
      });
      fail('Zero amount should have reverted but did not');
    } catch (e) {
      ok('Zero amount correctly reverted ✓');
    }
  }

  // ── Test 5: Amount < 100 SUN reverts ─────────────────────────────────────
  console.log('\n[ 5 ] splitPayment — 50 SUN (below minimum, must revert)...');
  {
    try {
      await contract.splitPayment(MERCHANT_ADDRESS).send({
        callValue: '50', shouldPollResponse: true
      });
      fail('Amount < 100 SUN should have reverted but did not');
    } catch (e) {
      ok('AmountTooSmall correctly reverted ✓');
    }
  }

  // ── Test 6: Contract holds zero balance after each split ──────────────────
  console.log('\n[ 6 ] Contract balance after all splits (must be 0)...');
  {
    const contractBalance = await getBalance(tronWeb, CONTRACT_ADDRESS);
    contractBalance === 0n
      ? ok(`Contract balance = 0 SUN (no funds held) ✓`)
      : fail(`Contract holds funds`, `balance = ${contractBalance} SUN`);
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════════════════');
  console.log(`  Results: ${passed} passed, ${failed} failed`);
  console.log('══════════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
}

main().catch(err => {
  console.error('\n❌ Test error:', err.message || err);
  process.exit(1);
});
