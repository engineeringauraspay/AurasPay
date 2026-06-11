"use client";

import { useTranslations } from "next-intl";
import { WidgetCard } from "../../shared";
import { StatisticsAreaChart } from "./components/StatisticsAreaChart";
import { useThemeTextColor } from "./hooks/useThemeTextColor";
import { useDashboardData, getLast7DaysSeries } from "../../context/DashboardDataContext";

export default function StatisticsChart() {
  const t = useTranslations();
  const textColor = useThemeTextColor();
  const { payments, isLoading } = useDashboardData();

  const data = isLoading ? [] : getLast7DaysSeries(payments);
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const yMax = Math.ceil(maxVal * 1.3) || 100;

  return (
    <WidgetCard
      title={t("Dashboard.statistics") || "Payment Volume (7d)"}
      action={{
        type: "dropdown",
        label: t("Dashboard.thisWeek") || "This week",
      }}
      className="bg-[var(--color-bg-secondary)]"
    >
      {isLoading ? (
        <div className="h-[150px] sm:h-[200px] rounded-lg bg-[var(--color-bg-card)] animate-pulse" />
      ) : (
        <StatisticsAreaChart textColor={textColor} data={data} yMax={yMax} />
      )}
    </WidgetCard>
  );
}
