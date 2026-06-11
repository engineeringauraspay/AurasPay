import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function PrivacyWalletLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
