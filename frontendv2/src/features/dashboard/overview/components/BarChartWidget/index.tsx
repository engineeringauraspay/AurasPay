"use client";

import { useTranslations } from "next-intl";
import { WidgetCard } from "../../shared";
import { PERFORMANCE_DATA } from "./config/barChart.config";
import { useThemeTextColor } from "./hooks/useThemeTextColor";
import { PerformanceBarChart, PerformanceSummary } from "./components";
import { useDashboardData, getNetworkBreakdown } from "../../context/DashboardDataContext";

export default function BarChartWidget() {
  const t = useTranslations();
  const textColor = useThemeTextColor();
  const { payments, isLoading } = useDashboardData();

  const hasPayments = !isLoading && payments.length > 0;
  const data = hasPayments ? getNetworkBreakdown(payments) : PERFORMANCE_DATA;

  return (
    <WidgetCard
      title="Network Breakdown"
      action={{
        type: "dropdown",
        label: "All Time",
      }}
    >
      {isLoading ? (
        <div className="h-[200px] sm:h-[220px] rounded-lg bg-[var(--color-bg-secondary)] animate-pulse" />
      ) : !hasPayments ? (
        <div className="h-[200px] sm:h-[220px] flex flex-col items-center justify-center gap-3 text-center rounded-lg bg-[var(--color-bg-secondary)]">
          <div className="text-4xl">📊</div>
          <p className="text-sm text-[var(--color-text-muted)]">No payments yet</p>
          <p className="text-xs text-[var(--color-text-muted)] max-w-[180px]">Create your first payment link to see network breakdown here</p>
        </div>
      ) : (
        <>
          <PerformanceBarChart data={data} textColor={textColor} />
          <PerformanceSummary data={data} />
        </>
      )}
    </WidgetCard>
  );
}

export { BarChartWidget };
