"use client";

import { createAppKit } from "@reown/appkit/react";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { SolanaAdapter } from "@reown/appkit-adapter-solana";
import { mainnet, bsc, solana } from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";

export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [mainnet, bsc, solana];

export const wagmiAdapter = new WagmiAdapter({
  networks: [mainnet, bsc],
  projectId,
  ssr: true,
});

export const solanaAdapter = new SolanaAdapter();

createAppKit({
  adapters: [wagmiAdapter, solanaAdapter],
  networks,
  projectId,
  metadata: {
    name: "AurasPay",
    description: "Secure Crypto Payment Gateway",
    url: "https://auraspay.com",
    icons: ["https://auraspay.com/logo.png"],
  },
  features: {
    analytics: false,
    email: false,
    socials: [],
    emailShowWallets: false,
  },
  themeMode: "dark",
  themeVariables: { "--w3m-z-index": 9999 },
});
