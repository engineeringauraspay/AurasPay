/**
 * Verify AurasPaySplitter source code on Etherscan.
 * Run AFTER deployment once the contract is mined.
 *
 * Usage:
 *   npm run verify:holesky
 *   npm run verify:mainnet
 */

const { run } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const abiPath = path.join(__dirname, '../../backend/abi/AurasPaySplitter.json');

  if (!fs.existsSync(abiPath)) {
    throw new Error(
      'backend/abi/AurasPaySplitter.json not found.\n' +
      'Run deploy first: npm run deploy:holesky'
    );
  }

  const { contractAddress, platformWallet } = JSON.parse(fs.readFileSync(abiPath, 'utf8'));

  console.log(`\nVerifying AurasPaySplitter at ${contractAddress}...`);
  console.log(`Constructor arg (platformWallet): ${platformWallet}\n`);

  await run('verify:verify', {
    address: contractAddress,
    constructorArguments: [platformWallet]
  });

  console.log('\n✅ Contract verified on Etherscan');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
