/**
 * Verify AurasPaySplitterBNB on BscScan.
 *
 * Usage:
 *   npm run verify:testnet
 *   npm run verify:mainnet
 *
 * Required env vars:
 *   BNB_SPLITTER_CONTRACT  — deployed contract address
 *   BNB_PLATFORM_WALLET    — constructor argument (must match deployment)
 *   BSCSCAN_API_KEY        — get free key at https://bscscan.com/myapikey
 */

const { run, network } = require('hardhat');

async function main() {
  const contractAddress = process.env.BNB_SPLITTER_CONTRACT;
  const platformWallet  = process.env.BNB_PLATFORM_WALLET;

  if (!contractAddress) {
    throw new Error('BNB_SPLITTER_CONTRACT is not set in environment.');
  }
  if (!platformWallet) {
    throw new Error('BNB_PLATFORM_WALLET is not set in environment.');
  }

  console.log(`\nVerifying AurasPaySplitterBNB on ${network.name}...`);
  console.log(`  Contract: ${contractAddress}`);
  console.log(`  Constructor arg (platformWallet): ${platformWallet}\n`);

  await run('verify:verify', {
    address: contractAddress,
    constructorArguments: [platformWallet]
  });

  console.log('\n✅ Verified on BscScan.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
