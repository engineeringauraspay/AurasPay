import type { Metadata } from "next";
export const metadata: Metadata = { title: "Create Payment" };
export default function CreatePaymentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
