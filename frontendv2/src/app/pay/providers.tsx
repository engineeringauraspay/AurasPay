"use client";

import "@/config/appkit";
import { wagmiAdapter } from "@/config/appkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import type { ReactNode } from "react";
import type { Config } from "wagmi";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

export default function PayProviders({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
