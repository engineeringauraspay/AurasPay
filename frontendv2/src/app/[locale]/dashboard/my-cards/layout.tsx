import type { Metadata } from "next";
export const metadata: Metadata = { title: "My Cards" };
export default function MyCardsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
