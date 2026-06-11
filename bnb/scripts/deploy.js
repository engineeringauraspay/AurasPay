/**
 * Deploy AurasPaySplitterBNB to BSC.
 *
 * Usage:
 *   npm run deploy:testnet    # BSC testnet (free tBNB from faucet)
 *   npm run deploy:mainnet    # BSC mainnet (~0.001 BNB needed)
 *
 * Required env vars (in bnb/.env or backend/.env):
 *   BNB_DEPLOYER_PRIVATE_KEY  — deployer wallet private key (with BNB for gas)
 *   BNB_PLATFORM_WALLET       — address that receives the 1% platform fee
 *
 * After deployment:
 *   1. Contract address is printed and saved to backend/abi/AurasPaySplitterBNB.json
 *   2. Run verify:testnet / verify:mainnet to publish source on BscScan
 *   3. Add BNB_SPLITTER_CONTRACT to backend/.env
 */

const { ethers, network } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log('\n═══════════════════════════════════════════════');
  console.log('  AurasPay Splitter BNB — Contract Deployment');
  console.log('═══════════════════════════════════════════════');
  console.log(`  Network:          ${network.name}`);
  console.log(`  Chain ID:         ${(await ethers.provider.getNetwork()).chainId}`);
  console.log(`  Deployer address: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`  Deployer balance: ${ethers.formatEther(balance)} BNB`);

  if (balance < ethers.parseEther('0.001') && network.name === 'bscMainnet') {
    throw new Error('Deployer balance too low. Need at least 0.001 BNB for mainnet deployment.');
  }

  const platformWallet = process.env.BNB_PLATFORM_WALLET;
  if (!platformWallet || !ethers.isAddress(platformWallet)) {
    throw new Error(
      'BNB_PLATFORM_WALLET is not set or is not a valid address.\n' +
      'Set it in bnb/.env or backend/.env before deploying.'
    );
  }
  console.log(`  Platform wallet:  ${platformWallet}`);
  console.log('───────────────────────────────────────────────\n');

  console.log('Deploying AurasPaySplitterBNB...');
  const Factory = await ethers.getContractFactory('AurasPaySplitterBNB');
  const contract = await Factory.deploy(platformWallet);
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log(`\n✅ AurasPaySplitterBNB deployed to: ${contractAddress}`);

  const storedWallet = await contract.platformWallet();
  console.log(`   platformWallet(): ${storedWallet}`);
  console.log(`   FEE_BPS():        ${await contract.FEE_BPS()} (${Number(await contract.FEE_BPS()) / 100}%)`);

  // Export ABI + address to backend/abi/
  const artifact = await ethers.getContractFactory('AurasPaySplitterBNB');
  const abi = JSON.parse(artifact.interface.formatJson());

  const output = {
    contractAddress,
    network: network.name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    platformWallet,
    deployedAt: new Date().toISOString(),
    abi
  };

  const abiDir  = path.join(__dirname, '../../backend/abi');
  const abiPath = path.join(abiDir, 'AurasPaySplitterBNB.json');
  fs.mkdirSync(abiDir, { recursive: true });
  fs.writeFileSync(abiPath, JSON.stringify(output, null, 2));
  console.log(`\n📄 ABI + address exported to: ${abiPath}`);

  const explorerBase = network.name === 'bscMainnet'
    ? 'https://bscscan.com/address/'
    : 'https://testnet.bscscan.com/address/';

  console.log('\n───────────────────────────────────────────────');
  console.log('  Next steps:');
  console.log(`  1. Add to backend/.env:`);
  console.log(`       BNB_SPLITTER_CONTRACT="${contractAddress}"`);
  console.log(`       BNB_PLATFORM_WALLET="${platformWallet}"`);
  console.log(`  2. Verify on BscScan:`);
  console.log(`       npm run verify:${network.name}`);
  console.log(`  3. View on BscScan:`);
  console.log(`       ${explorerBase}${contractAddress}`);
  console.log('═══════════════════════════════════════════════\n');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
