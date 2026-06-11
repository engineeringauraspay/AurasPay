require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

const DEPLOYER_PRIVATE_KEY    = process.env.BNB_DEPLOYER_PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000001';
const BNB_RPC_URL_MAINNET     = process.env.BNB_RPC_URL              || 'https://bsc-dataseed.binance.org/';
const BNB_RPC_URL_TESTNET     = process.env.BNB_RPC_URL_TESTNET      || 'https://data-seed-prebsc-1-s1.binance.org:8545/';
const BSCSCAN_API_KEY         = process.env.BSCSCAN_API_KEY          || '';

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },

  networks: {
    hardhat: {
      chainId: 31337
    },

    // BSC Testnet (chain ID 97) — get free tBNB at https://testnet.bnbchain.org/faucet-smart
    bscTestnet: {
      url: BNB_RPC_URL_TESTNET,
      chainId: 97,
      accounts: [DEPLOYER_PRIVATE_KEY],
      gasPrice: 10000000000  // 10 Gwei
    },

    // BSC Mainnet (chain ID 56)
    bscMainnet: {
      url: BNB_RPC_URL_MAINNET,
      chainId: 56,
      accounts: [DEPLOYER_PRIVATE_KEY],
      gasPrice: 3000000000   // 3 Gwei (BSC standard)
    }
  },

  etherscan: {
    apiKey: BSCSCAN_API_KEY
  },

  gasReporter: {
    enabled: true,
    currency: 'USD',
    token: 'BNB'
  }
};
