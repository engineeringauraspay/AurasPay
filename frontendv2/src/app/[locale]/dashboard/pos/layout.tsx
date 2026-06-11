import type { Metadata } from "next";
export const metadata: Metadata = { title: "Point of Sale" };
export default function POSLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
