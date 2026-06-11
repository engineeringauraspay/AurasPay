import type { Metadata } from "next";
export const metadata: Metadata = { title: "Payment Details" };
export default function PaymentDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
