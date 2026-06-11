/**
 * Deploy AurasPaySplitter to the selected network.
 *
 * Usage:
 *   npm run deploy:holesky   # testnet
 *   npm run deploy:mainnet   # mainnet (needs real ETH in deployer wallet)
 *
 * After deployment:
 *   1. The contract address is printed and saved to ../backend/abi/AurasPaySplitter.json
 *   2. Run verify:holesky / verify:mainnet to publish source on Etherscan
 *   3. Add the contract address to backend/.env as ETH_SPLITTER_CONTRACT
 */

const { ethers, network } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log('\n═══════════════════════════════════════════════');
  console.log('  AurasPay Splitter — Contract Deployment');
  console.log('═══════════════════════════════════════════════');
  console.log(`  Network:          ${network.name}`);
  console.log(`  Deployer address: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`  Deployer balance: ${ethers.formatEther(balance)} ETH`);

  const platformWallet = process.env.ETH_PLATFORM_WALLET;
  if (!platformWallet || !ethers.isAddress(platformWallet)) {
    throw new Error(
      'ETH_PLATFORM_WALLET is not set or is not a valid Ethereum address.\n' +
      'Set it in ethereum/.env before deploying.'
    );
  }
  console.log(`  Platform wallet:  ${platformWallet}`);
  console.log('───────────────────────────────────────────────\n');

  // Deploy
  console.log('Deploying AurasPaySplitter...');
  const Factory = await ethers.getContractFactory('AurasPaySplitter');
  const contract = await Factory.deploy(platformWallet);
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log(`\n✅ AurasPaySplitter deployed to: ${contractAddress}`);

  // Verify immutable state
  const storedWallet = await contract.platformWallet();
  console.log(`   platformWallet():  ${storedWallet}`);
  console.log(`   FEE_BPS():         ${await contract.FEE_BPS()} (${Number(await contract.FEE_BPS()) / 100}%)`);

  // Export ABI + address to backend/abi/
  const artifact = await ethers.getContractFactory('AurasPaySplitter');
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
  const abiPath = path.join(abiDir, 'AurasPaySplitter.json');
  fs.mkdirSync(abiDir, { recursive: true });
  fs.writeFileSync(abiPath, JSON.stringify(output, null, 2));
  console.log(`\n📄 ABI + address exported to: ${abiPath}`);

  console.log('\n───────────────────────────────────────────────');
  console.log('  Next steps:');
  console.log(`  1. Add to backend/.env:`);
  console.log(`       ETH_SPLITTER_CONTRACT="${contractAddress}"`);
  console.log(`       ETH_PLATFORM_WALLET="${platformWallet}"`);
  console.log(`  2. Verify on Etherscan:`);
  console.log(`       npm run verify:${network.name}`);
  console.log('═══════════════════════════════════════════════\n');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
