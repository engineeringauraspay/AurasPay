"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BarChart2 } from "lucide-react";
import { RevenueChartHeader } from "./components/RevenueChartHeader";
import { RevenueAreaChart } from "./components/RevenueAreaChart";
import { useRevenueData } from "./hooks/useRevenueData";
import { useChartDownload } from "@/hooks";
import { useAnalyticsData } from "../../context/AnalyticsDataContext";
import { type TimeFrame } from "./config/revenue.config";

export function RevenueChart() {
  const t = useTranslations("Analytics");
  const [activeTab, setActiveTab] = useState<TimeFrame>("monthly");
  const { isLoading } = useAnalyticsData();

  const { chartRef, downloadAsPNG } = useChartDownload({
    filename: t("revenueVsExpenses"),
  });

  const { chartData, xAxisLabels, yDomain, hasRealData } = useRevenueData({
    activeTab,
    translate: t,
  });

  return (
    <div className="lg:col-span-2 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-4 xl:p-6">
      <RevenueChartHeader
        title={t("revenueVsExpenses")}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as TimeFrame)}
        onDownload={downloadAsPNG}
        translate={(key) => t(key as "daily" | "weekly" | "monthly" | "yearly")}
      />
      {isLoading ? (
        <div className="h-[350px] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !hasRealData ? (
        <div className="h-[350px] flex flex-col items-center justify-center gap-3 text-center">
          <BarChart2 className="w-10 h-10 text-[var(--color-text-muted)] opacity-40" />
          <p className="text-sm font-medium text-[var(--color-text-secondary)]">{t("noPaymentsYet")}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{t("noDataHint")}</p>
        </div>
      ) : (
        <RevenueAreaChart
          ref={chartRef}
          data={chartData}
          xAxisLabels={xAxisLabels}
          yDomain={yDomain}
        />
      )}
    </div>
  );
}

export default RevenueChart;
