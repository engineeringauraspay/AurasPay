import type { Metadata } from "next";
export const metadata: Metadata = { title: "My Wallets" };
export default function MyWalletsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
