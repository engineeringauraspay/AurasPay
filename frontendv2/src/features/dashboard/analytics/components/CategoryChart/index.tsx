"use client";

import { useTranslations } from "next-intl";
import { ChartHeader } from "./components/ChartHeader";
import { CategoryDonutChart } from "./components/CategoryDonutChart";
import { useChartDownload } from "@/hooks";
import { useAnalyticsData, getNetworkDonut } from "../../context/AnalyticsDataContext";

export function CategoryChart() {
  const t = useTranslations("Analytics");
  const { chartRef, downloadAsPNG } = useChartDownload({
    filename: t("spendingByCategory"),
  });
  const { payments, isLoading } = useAnalyticsData();

  const donutData = isLoading || payments.length === 0 ? undefined : getNetworkDonut(payments);
  const totalCount = isLoading ? 0 : payments.length;

  return (
    <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-4 xl:p-6">
      <ChartHeader title="Network Breakdown" onDownload={downloadAsPNG} />
      <CategoryDonutChart
        ref={chartRef}
        data={donutData}
        totalValue={totalCount}
        totalLabel="Payments"
      />
    </div>
  );
}

export default CategoryChart;
