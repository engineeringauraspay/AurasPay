import type { Metadata } from "next";
export const metadata: Metadata = { title: "Wallet Help" };
export default function WalletHelpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
