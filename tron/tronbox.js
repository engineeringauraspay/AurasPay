require('dotenv').config();

const PRIVATE_KEY    = process.env.TRON_DEPLOYER_PRIVATE_KEY || '0000000000000000000000000000000000000000000000000000000000000001';
const TRON_PRO_API_KEY = process.env.TRON_PRO_API_KEY || '';

/**
 * feeLimit: maximum TRX (in SUN) the deployer is willing to spend.
 *   1_500_000_000 SUN = 1500 TRX — a safe ceiling; actual deployment costs ~12 TRX.
 *
 * userFeePercentage: 100 means the tx sender pays 100% of energy costs.
 *
 * originEnergyLimit: max energy the contract origin contributes when others call it.
 *   10_000_000 is a standard safe ceiling for a simple stateless contract.
 */
module.exports = {
  networks: {
    // Local Tron node — start with:
    //   docker run -it -p 9090:9090 --rm --name tron trontools/quickstart
    development: {
      privateKey: PRIVATE_KEY,
      userFeePercentage: 100,
      feeLimit: 1_500_000_000,
      originEnergyLimit: 10_000_000,
      fullHost: 'http://127.0.0.1:9090',
      network_id: '*'
    },

    // Nile testnet — primary Tron testnet
    // Faucet: https://nileex.io/join/getJoinPage
    nile: {
      privateKey: PRIVATE_KEY,
      userFeePercentage: 100,
      feeLimit: 1_500_000_000,
      originEnergyLimit: 10_000_000,
      fullHost: 'https://nile.trongrid.io',
      network_id: '*'
    },

    // Shasta testnet
    // Faucet: https://www.trongrid.io/shasta
    shasta: {
      privateKey: PRIVATE_KEY,
      userFeePercentage: 100,
      feeLimit: 1_500_000_000,
      originEnergyLimit: 10_000_000,
      fullHost: 'https://api.shasta.trongrid.io',
      headers: { 'TRON-PRO-API-KEY': TRON_PRO_API_KEY },
      network_id: '*'
    },

    // Tron mainnet — requires funded deployer wallet (≥50 TRX)
    mainnet: {
      privateKey: PRIVATE_KEY,
      userFeePercentage: 100,
      feeLimit: 1_500_000_000,
      originEnergyLimit: 10_000_000,
      fullHost: 'https://api.trongrid.io',
      headers: { 'TRON-PRO-API-KEY': TRON_PRO_API_KEY },
      network_id: '1'
    }
  },

  compilers: {
    solc: {
      version: '0.8.20',
      settings: {
        optimizer: {
          enabled: true,
          runs: 200  // optimise for repeated calls (split functions called many times)
        }
      }
    }
  }
};
