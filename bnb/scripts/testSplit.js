/**
 * Live testnet smoke test for AurasPaySplitterBNB.
 * Tests: splitPayment (native BNB) — verifies 99/1 split on-chain.
 */

const { ethers } = require('hardhat');
require('dotenv').config();

const CONTRACT_ADDRESS  = '0x2b3689C4ACb12F7016c4131F6cD84cA831036176';
const PLATFORM_WALLET   = '0xe4CDf8FF65378bB9e4008527d471D7c7B7915844';
const MERCHANT_ADDRESS  = '0x1234567890123456789012345678901234567890'; // test merchant

async function main() {
  const [payer] = await ethers.getSigners();
  const provider = payer.provider;

  console.log('\n═══════════════════════════════════════════════');
  console.log('  AurasPaySplitterBNB — Testnet Split Test');
  console.log('═══════════════════════════════════════════════');
  console.log(`  Contract:  ${CONTRACT_ADDRESS}`);
  console.log(`  Payer:     ${payer.address}`);
  console.log(`  Merchant:  ${MERCHANT_ADDRESS}`);
  console.log(`  Platform:  ${PLATFORM_WALLET}`);

  // Load contract
  const artifact = require('../../backend/abi/AurasPaySplitterBNB.json');
  const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, payer);

  // Snapshot balances before
  const payerBefore    = await provider.getBalance(payer.address);
  const merchantBefore = await provider.getBalance(MERCHANT_ADDRESS);
  const platformBefore = await provider.getBalance(PLATFORM_WALLET);

  const sendAmount = ethers.parseEther('0.01'); // send 0.01 tBNB

  console.log('\n─── Before ─────────────────────────────────────');
  console.log(`  Payer:    ${ethers.formatEther(payerBefore)} tBNB`);
  console.log(`  Merchant: ${ethers.formatEther(merchantBefore)} tBNB`);
  console.log(`  Platform: ${ethers.formatEther(platformBefore)} tBNB`);
  console.log(`\n  Sending: ${ethers.formatEther(sendAmount)} tBNB → splitPayment()`);

  // Call splitPayment
  const tx = await contract.splitPayment(MERCHANT_ADDRESS, { value: sendAmount });
  console.log(`\n  Tx hash: ${tx.hash}`);
  console.log('  Waiting for confirmation...');
  const receipt = await tx.wait();
  console.log(`  ✅ Confirmed in block ${receipt.blockNumber} (gas used: ${receipt.gasUsed})`);

  // Snapshot balances after
  const merchantAfter  = await provider.getBalance(MERCHANT_ADDRESS);
  const platformAfter  = await provider.getBalance(PLATFORM_WALLET);

  const merchantGot = merchantAfter - merchantBefore;
  const platformGot = platformAfter - platformBefore;

  const expectedMerchant = sendAmount * 9900n / 10000n;
  const expectedPlatform = sendAmount - expectedMerchant;

  console.log('\n─── After ──────────────────────────────────────');
  console.log(`  Merchant received: ${ethers.formatEther(merchantGot)} tBNB  (expected: ${ethers.formatEther(expectedMerchant)})`);
  console.log(`  Platform received: ${ethers.formatEther(platformGot)} tBNB  (expected: ${ethers.formatEther(expectedPlatform)})`);

  console.log('\n─── Assertions ─────────────────────────────────');
  const merchantOk = merchantGot === expectedMerchant;
  const platformOk = platformGot === expectedPlatform;

  console.log(`  Merchant 99% split: ${merchantOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`  Platform  1% split: ${platformOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`  No funds stuck in contract: ${(await provider.getBalance(CONTRACT_ADDRESS)) === 0n ? '✅ PASS' : '❌ FAIL'}`);

  if (!merchantOk || !platformOk) process.exitCode = 1;

  console.log(`\n  BscScan: https://testnet.bscscan.com/tx/${tx.hash}`);
  console.log('═══════════════════════════════════════════════\n');
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
