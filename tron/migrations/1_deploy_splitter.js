/**
 * Deploy AurasPaySplitterTron to the selected network.
 *
 * Usage (via TronBox migrations):
 *   npm run migrate:nile      # Nile testnet
 *   npm run migrate:mainnet   # mainnet (needs real TRX in deployer wallet)
 *
 * For a richer deployment experience with ABI export use:
 *   npm run deploy:nile
 *   npm run deploy:mainnet
 *
 * Required env vars (set in tron/.env):
 *   TRON_DEPLOYER_PRIVATE_KEY  — deployer wallet private key (hex, no 0x)
 *   TRON_PLATFORM_WALLET       — Base58 or hex address of the platform fee wallet
 */

const AurasPaySplitterTron = artifacts.require('AurasPaySplitterTron');

module.exports = async function (deployer, network, accounts) {
  let platformWallet = process.env.TRON_PLATFORM_WALLET;

  if (!platformWallet) {
    if (network === 'mainnet') {
      throw new Error(
        'TRON_PLATFORM_WALLET must be set in tron/.env before deploying to mainnet.'
      );
    }
    // Fall back to second test account for dev/testnet
    platformWallet = accounts[1];
    console.log(`  [WARN] TRON_PLATFORM_WALLET not set — using test account: ${platformWallet}`);
  }

  console.log(`\n  Network:          ${network}`);
  console.log(`  Platform wallet:  ${platformWallet}`);
  console.log('  Deploying AurasPaySplitterTron...\n');

  await deployer.deploy(AurasPaySplitterTron, platformWallet);

  const instance = await AurasPaySplitterTron.deployed();
  console.log(`\n  ✅ AurasPaySplitterTron deployed to: ${instance.address}`);
  console.log(`\n  Next steps:`);
  console.log(`    Add to backend/.env:`);
  console.log(`      TRON_SPLITTER_CONTRACT="${instance.address}"`);
  console.log(`      TRON_PLATFORM_WALLET="${platformWallet}"`);
};
