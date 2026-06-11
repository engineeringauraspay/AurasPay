import type { Metadata } from "next";
import { TransactionsGrid } from "@/features/dashboard/transactions";

export const metadata: Metadata = { title: "Payments" };

export default function TransactionsPage() {
  return <TransactionsGrid />;
}
