"use client";

import { useTranslations } from "next-intl";
import { ChartHeader } from "../CategoryChart/components/ChartHeader";
import { TransactionsTable } from "./components/TransactionsTable";
import { useChartDownload } from "@/hooks";
import { useAnalyticsData } from "../../context/AnalyticsDataContext";
import type { TransactionRow } from "./config/transactions.config";

function mapPayments(payments: ReturnType<typeof useAnalyticsData>["payments"]): TransactionRow[] {
  return payments.slice(0, 10).map((p) => ({
    id: p.id,
    merchant: p.description || `Payment #${(p.publicId ?? p.id).slice(0, 8)}`,
    category: p.network ?? "transfer",
    date: p.createdAt,
    amount: p.status === "COMPLETED" ? parseFloat(p.amount || "0") : -parseFloat(p.amount || "0"),
    status: p.status === "COMPLETED"
      ? "completed"
      : p.status === "PENDING"
      ? "pending"
      : "failed",
    iconType: "transfer" as const,
  }));
}

export function RecentTransactions() {
  const t = useTranslations("Analytics");
  const { chartRef, downloadAsPNG } = useChartDownload({
    filename: t("recentTransactions"),
  });
  const { payments, isLoading } = useAnalyticsData();

  const tableData = isLoading || payments.length === 0 ? undefined : mapPayments(payments);

  return (
    <div className="lg:col-span-2 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-4 xl:p-6">
      <ChartHeader title={t("recentTransactions")} onDownload={downloadAsPNG} />
      <div ref={chartRef}>
        {isLoading ? (
          <div className="space-y-3 py-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-[var(--color-bg-card)] animate-pulse" />
            ))}
          </div>
        ) : (
          <TransactionsTable data={tableData} />
        )}
      </div>
    </div>
  );
}

export default RecentTransactions;
