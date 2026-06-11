/**
 * Standalone deploy script for AurasPaySplitterTron.
 *
 * Mirrors ethereum/scripts/deploy.js — deploys the contract and saves
 * ABI + address to backend/abi/AurasPaySplitterTron.json.
 *
 * Usage:
 *   npm run deploy:nile       # Nile testnet
 *   npm run deploy:shasta     # Shasta testnet
 *   npm run deploy:mainnet    # Tron mainnet (fund deployer with ≥50 TRX first)
 *
 * Required env vars in tron/.env:
 *   TRON_DEPLOYER_PRIVATE_KEY  — hex private key (no 0x prefix)
 *   TRON_PLATFORM_WALLET       — Base58 (TXXXXXX) platform fee wallet address
 *   TRON_PRO_API_KEY           — TronGrid API key (free at trongrid.io)
 */

const { TronWeb } = require('tronweb');
const fs      = require('fs');
const path    = require('path');
require('dotenv').config();

const NETWORKS = {
  development: { fullHost: 'http://127.0.0.1:9090',         useApiKey: false },
  nile:        { fullHost: 'https://nile.trongrid.io',       useApiKey: false },
  shasta:      { fullHost: 'https://api.shasta.trongrid.io', useApiKey: true  },
  mainnet:     { fullHost: 'https://api.trongrid.io',        useApiKey: true  }
};

// Poll interval and max attempts while waiting for confirmation
const POLL_INTERVAL_MS = 3_000;
const POLL_MAX         = 40;      // 40 × 3s = 2 minutes max wait

async function waitForContract(tronWeb, txId) {
  for (let i = 0; i < POLL_MAX; i++) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    const info = await tronWeb.trx.getTransactionInfo(txId);
    if (info && info.contract_address) return info;
  }
  throw new Error(`Timed out waiting for transaction ${txId}`);
}

async function main() {
  const network = process.argv[2] || 'nile';
  const netConfig = NETWORKS[network];
  if (!netConfig) {
    throw new Error(`Unknown network "${network}". Choose: ${Object.keys(NETWORKS).join(' | ')}`);
  }

  const privateKey = process.env.TRON_DEPLOYER_PRIVATE_KEY;
  if (!privateKey) throw new Error('TRON_DEPLOYER_PRIVATE_KEY is not set in tron/.env');

  const platformWallet = process.env.TRON_PLATFORM_WALLET;
  if (!platformWallet) throw new Error('TRON_PLATFORM_WALLET is not set in tron/.env');

  const apiKey = process.env.TRON_PRO_API_KEY || '';
  if (netConfig.useApiKey && !apiKey) {
    console.warn('  [WARN] TRON_PRO_API_KEY is not set — requests may be rate-limited.');
  }

  // Initialise TronWeb
  const tronWeb = new TronWeb({
    fullHost: netConfig.fullHost,
    headers:  netConfig.useApiKey ? { 'TRON-PRO-API-KEY': apiKey } : {},
    privateKey
  });

  const deployerAddress = tronWeb.address.fromPrivateKey(privateKey);
  const balanceSun      = await tronWeb.trx.getBalance(deployerAddress);
  const balanceTrx      = (balanceSun / 1_000_000).toFixed(4);

  console.log('\n═══════════════════════════════════════════════════');
  console.log('  AurasPay Splitter Tron — Contract Deployment');
  console.log('═══════════════════════════════════════════════════');
  console.log(`  Network:          ${network}`);
  console.log(`  Full host:        ${netConfig.fullHost}`);
  console.log(`  Deployer address: ${deployerAddress}`);
  console.log(`  Deployer balance: ${balanceTrx} TRX`);
  console.log(`  Platform wallet:  ${platformWallet}`);
  console.log('───────────────────────────────────────────────────\n');

  if (network === 'mainnet' && balanceSun < 50_000_000) {
    throw new Error(
      `Deployer balance too low: ${balanceTrx} TRX. ` +
      `Fund ${deployerAddress} with at least 50 TRX and retry.`
    );
  }

  // Load compiled artifact (run `npm run compile` first)
  const artifactPath = path.join(__dirname, '../build/contracts/AurasPaySplitterTron.json');
  if (!fs.existsSync(artifactPath)) {
    throw new Error(
      `Compiled artifact not found at:\n  ${artifactPath}\n` +
      'Run "npm run compile" first.'
    );
  }
  const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  // Convert platform wallet from Base58 to hex for ABI encoding
  // tronWeb.address.toHex returns a 0x41... string; drop the 0x for TronWeb internals
  let platformHex = platformWallet;
  if (!platformWallet.startsWith('0x') && !platformWallet.startsWith('41')) {
    platformHex = tronWeb.address.toHex(platformWallet);
  }

  console.log('Deploying AurasPaySplitterTron...');

  // Build the deploy transaction
  const cleanBytecode = bytecode.startsWith('0x') ? bytecode.slice(2) : bytecode;

  const deployTx = await tronWeb.transactionBuilder.createSmartContract(
    {
      abi,
      bytecode:          cleanBytecode,
      feeLimit:          1_500_000_000,   // 1500 TRX ceiling — actual ~12 TRX
      callValue:         0,
      userFeePercentage: 100,
      originEnergyLimit: 10_000_000,
      parameters:        [platformHex]    // constructor arg: address _platformWallet
    },
    tronWeb.address.toHex(deployerAddress)
  );

  // Sign
  const signedTx = await tronWeb.trx.sign(deployTx, privateKey);

  // Broadcast
  const broadcast = await tronWeb.trx.sendRawTransaction(signedTx);
  const txId      = broadcast.txid ?? broadcast.transaction?.txID;
  if (!txId) {
    throw new Error(`Broadcast failed:\n${JSON.stringify(broadcast, null, 2)}`);
  }
  console.log(`  Transaction ID: ${txId}`);
  console.log('  Waiting for confirmation (up to 2 minutes)...');

  // Wait for on-chain confirmation
  const txInfo        = await waitForContract(tronWeb, txId);
  const contractAddrHex  = txInfo.contract_address;
  const contractAddress  = tronWeb.address.fromHex(contractAddrHex);
  const energyUsed    = txInfo.receipt?.energy_usage_total ?? 'unknown';
  const trxCost       = typeof energyUsed === 'number'
    ? (energyUsed * 100 / 1_000_000).toFixed(4)
    : 'unknown';

  console.log(`\n✅ AurasPaySplitterTron deployed!`);
  console.log(`   Base58 address: ${contractAddress}`);
  console.log(`   Hex address:    ${contractAddrHex}`);
  console.log(`   Energy used:    ${energyUsed}`);
  console.log(`   TRX cost:       ~${trxCost} TRX`);

  // Verify immutable state
  const deployed = await tronWeb.contract(abi).at(contractAddress);
  const storedWallet = await deployed.platformWallet().call();
  const storedFee    = await deployed.FEE_BPS().call();
  console.log(`   platformWallet(): ${storedWallet}`);
  console.log(`   FEE_BPS():        ${storedFee} (${Number(storedFee) / 100}%)`);

  // Export ABI + address to backend/abi/
  const output = {
    contractAddress,
    contractAddressHex: contractAddrHex,
    network,
    fullHost: netConfig.fullHost,
    platformWallet,
    deployedAt: new Date().toISOString(),
    txId,
    energyUsed,
    trxCost,
    abi
  };

  const abiDir  = path.join(__dirname, '../../backend/abi');
  const abiPath = path.join(abiDir, 'AurasPaySplitterTron.json');
  fs.mkdirSync(abiDir, { recursive: true });
  fs.writeFileSync(abiPath, JSON.stringify(output, null, 2));
  console.log(`\n📄 ABI + address exported to: ${abiPath}`);

  console.log('\n───────────────────────────────────────────────────');
  console.log('  Next steps:');
  console.log('  1. Add to backend/.env:');
  console.log(`       TRON_SPLITTER_CONTRACT="${contractAddress}"`);
  console.log(`       TRON_PLATFORM_WALLET="${platformWallet}"`);
  console.log('  2. Verify source on Tronscan:');
  const scanBase = network === 'mainnet'
    ? 'https://tronscan.org/#/contract'
    : network === 'nile'
      ? 'https://nile.tronscan.org/#/contract'
      : 'https://shasta.tronscan.org/#/contract';
  console.log(`       ${scanBase}/${contractAddress}/code`);
  console.log('═══════════════════════════════════════════════════\n');
}

main().catch(err => {
  console.error('\n❌ Deployment failed:', err.message || err);
  process.exit(1);
});
