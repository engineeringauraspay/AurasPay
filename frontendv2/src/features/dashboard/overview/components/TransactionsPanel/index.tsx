"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { WidgetCard } from "../../shared";
import { TransactionItem } from "./components/TransactionItem";
import { useDashboardData } from "../../context/DashboardDataContext";

function isToday(dateStr: string) {
  const today = new Date().toISOString().slice(0, 10);
  return dateStr.slice(0, 10) === today;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function TransactionsPanel() {
  const t = useTranslations();
  const { payments, isLoading } = useDashboardData();

  const recent = payments.slice(0, 8);
  const todayTx = recent.filter((p) => isToday(p.createdAt));
  const olderTx = recent.filter((p) => !isToday(p.createdAt)).slice(0, 3);

  const toItem = (p: (typeof payments)[0]) => ({
    name: p.description || `Payment #${p.publicId?.slice(0, 8) ?? p.id.slice(0, 8)}`,
    type: p.network ?? "—",
    amount: `${parseFloat(p.amount || "0").toFixed(4)} ${p.currency ?? ""}`.trim(),
    isIncoming: p.status === "COMPLETED",
  });

  return (
    <WidgetCard
      title={t("Dashboard.transactions") || "Transactions"}
      action={{
        type: "link",
        label: t("Dashboard.showMore") || "Show more",
        href: "/dashboard/payments",
      }}
    >
      {isLoading ? (
        <div className="space-y-3 py-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-[var(--color-bg-secondary)] animate-pulse" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="py-8 text-center text-[var(--color-text-muted)] text-sm">
          No payments yet.{" "}
          <Link href="/dashboard/create-payment" className="text-[var(--color-primary)] hover:underline">
            Create a payment link
          </Link>
        </div>
      ) : (
        <>
          {todayTx.length > 0 && (
            <div>
              <p className="text-[var(--color-text-muted)] text-[11px] font-medium uppercase tracking-wide mb-1">
                {t("Dashboard.today") || "Today"}
              </p>
              {todayTx.map((p) => (
                <TransactionItem key={p.id} {...toItem(p)} />
              ))}
            </div>
          )}
          {olderTx.length > 0 && (
            <div className="mt-2 hidden sm:block">
              <p className="text-[var(--color-text-muted)] text-[11px] font-medium uppercase tracking-wide mb-1">
                {formatDate(olderTx[0].createdAt)}
              </p>
              {olderTx.map((p) => (
                <TransactionItem key={p.id} {...toItem(p)} />
              ))}
            </div>
          )}
          {todayTx.length === 0 && olderTx.length === 0 && recent.length > 0 && (
            <div>
              {recent.slice(0, 5).map((p) => (
                <TransactionItem key={p.id} {...toItem(p)} />
              ))}
            </div>
          )}
        </>
      )}
    </WidgetCard>
  );
}
