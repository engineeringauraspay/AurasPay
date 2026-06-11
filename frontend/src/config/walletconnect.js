import { createAppKit } from '@reown/appkit/react';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { BitcoinAdapter } from '@reown/appkit-adapter-bitcoin';
import { TronAdapter } from '@reown/appkit-adapter-tron';
import { SolanaAdapter } from '@reown/appkit-adapter-solana';
import { mainnet, polygon, arbitrum, base, optimism, bitcoin, bsc, tron, solana, solanaDevnet } from '@reown/appkit/networks';

// Get project ID from environment variable
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

if (!projectId || projectId === 'YOUR_PROJECT_ID_HERE') {
  console.warn('⚠️  WalletConnect Project ID not set! Get one at https://cloud.reown.com');
}

// Set up networks - Ethereum, BSC, Bitcoin, Tron and Solana
const ethereumNetworks = [mainnet, polygon, arbitrum, base, optimism, bsc];
const bitcoinNetworks = [bitcoin];
const tronNetworks = [tron];
const solanaNetworks = [solana, solanaDevnet];
export const networks = [...ethereumNetworks, ...bitcoinNetworks, ...tronNetworks, ...solanaNetworks];

// Set up Wagmi adapter for Ethereum networks
export const wagmiAdapter = new WagmiAdapter({
  networks: ethereumNetworks,
  projectId: projectId || 'demo-project-id',
});

// Set up Bitcoin adapter
export const bitcoinAdapter = new BitcoinAdapter({
  projectId: projectId || 'demo-project-id',
});

// Set up Tron adapter
export const tronAdapter = new TronAdapter();

// Set up Solana adapter
export const solanaAdapter = new SolanaAdapter();

// Metadata for your app
export const metadata = {
  name: 'AurasPay',
  description: 'Decentralized Crypto Payment Gateway',
  url: 'https://auraspay.com',
  icons: ['https://auraspay.com/logo.png']
};

// Create and export WalletConnect modal with Ethereum, Bitcoin, Tron and Solana support
// Initialize the modal - this should only be called once
let modal;

export function initializeAppKit() {
  if (!modal) {
    modal = createAppKit({
      adapters: [wagmiAdapter, bitcoinAdapter, tronAdapter, solanaAdapter],
      networks,
      projectId: projectId || 'demo-project-id',
      metadata,
      features: {
        analytics: false,
        email: false,
        socials: [],
        emailShowWallets: false,
      },
      themeMode: 'dark',
      themeVariables: {
        '--w3m-z-index': 9999,
      },
      enableAnalytics: false,
      enableOnramp: false,
    });
  }
  return modal;
}

// Auto-initialize
export const appKitModal = initializeAppKit();

export default appKitModal;
