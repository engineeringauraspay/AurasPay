require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

const DEPLOYER_PRIVATE_KEY = process.env.ETH_DEPLOYER_PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000001';
const ETH_RPC_URL_HOLESKY  = process.env.ETH_RPC_URL_HOLESKY  || 'https://rpc.holesky.ethpandaops.io';
const ETH_RPC_URL_SEPOLIA  = process.env.ETH_RPC_URL_SEPOLIA  || 'https://sepolia.drpc.org';
const ETH_RPC_URL_MAINNET  = process.env.ETH_RPC_URL_MAINNET  || 'https://eth-mainnet.g.alchemy.com/v2/your-api-key';
const ETHERSCAN_API_KEY    = process.env.ETHERSCAN_API_KEY    || '';

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200   // optimise for repeated calls (split functions called many times)
      }
    }
  },

  networks: {
    // Local Hardhat node — used for tests
    hardhat: {
      chainId: 31337
    },

    // Holesky testnet (chain ID 17000)
    holesky: {
      url: ETH_RPC_URL_HOLESKY,
      chainId: 17000,
      accounts: [DEPLOYER_PRIVATE_KEY]
    },

    // Sepolia testnet (chain ID 11155111)
    sepolia: {
      url: ETH_RPC_URL_SEPOLIA,
      chainId: 11155111,
      accounts: [DEPLOYER_PRIVATE_KEY]
    },

    // Ethereum mainnet
    mainnet: {
      url: ETH_RPC_URL_MAINNET,
      chainId: 1,
      accounts: [DEPLOYER_PRIVATE_KEY]
    }
  },

  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
    customChains: [
      {
        network: 'holesky',
        chainId: 17000,
        urls: {
          apiURL: 'https://api-holesky.etherscan.io/api',
          browserURL: 'https://holesky.etherscan.io'
        }
      }
    ]
  },

  // Show gas usage in test output
  gasReporter: {
    enabled: true,
    currency: 'USD'
  }
};
