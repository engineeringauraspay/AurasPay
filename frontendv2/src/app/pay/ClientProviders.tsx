"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Load wallet providers client-side only (prevents Turbopack from SSR-bundling
// walletconnect's pino/thread-stream which contain non-JS test files)
const PayProviders = dynamic(() => import("./providers"), { ssr: false });

export default function ClientProviders({ children }: { children: ReactNode }) {
  return <PayProviders>{children}</PayProviders>;
}
