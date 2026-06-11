"use client";

import { useTranslations } from "next-intl";
import { Activity } from "lucide-react";
import { ChartHeader } from "../CategoryChart/components/ChartHeader";
import { ActivityHeatmap } from "./components/ActivityHeatmap";
import { ActivityTrendChart } from "./components/ActivityTrendChart";
import { SpendingTrendChart } from "./components/SpendingTrendChart";
import { useChartDownload } from "@/hooks";
import { useAnalyticsData, getWeeklyActivity } from "../../context/AnalyticsDataContext";

// Re-export components for clean imports
export { ActivityHeatmap } from "./components/ActivityHeatmap";
export { ActivityTrendChart } from "./components/ActivityTrendChart";
export { SpendingTrendChart } from "./components/SpendingTrendChart";

export function WeeklyActivity() {
  const t = useTranslations("Analytics");
  const { chartRef, downloadAsPNG } = useChartDownload({
    filename: t("weeklyActivity"),
  });
  const { payments, isLoading } = useAnalyticsData();

  const real = isLoading ? null : getWeeklyActivity(payments);
  const hasData = real !== null && real.some((d) => d.transactions > 0);

  return (
    <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-4 xl:p-6">
      <ChartHeader title={t("weeklyActivity")} onDownload={downloadAsPNG} />
      {isLoading ? (
        <div className="h-[220px] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !hasData ? (
        <div className="h-[220px] flex flex-col items-center justify-center gap-3 text-center">
          <Activity className="w-10 h-10 text-[var(--color-text-muted)] opacity-40" />
          <p className="text-sm font-medium text-[var(--color-text-secondary)]">{t("noPaymentsYet")}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{t("noDataHint")}</p>
        </div>
      ) : (
        <div ref={chartRef} className="space-y-6 py-5 pb-0">
          <ActivityHeatmap data={real!} />
          <div className="grid grid-cols-2 gap-4 pt-5 border-t border-[var(--color-border-primary)]">
            <ActivityTrendChart data={real!} />
            <SpendingTrendChart data={real!} />
          </div>
        </div>
      )}
    </div>
  );
}

export default WeeklyActivity;
