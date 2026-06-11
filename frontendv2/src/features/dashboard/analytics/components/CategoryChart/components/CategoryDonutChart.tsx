"use client";

import { forwardRef } from "react";
import { PieChart } from "lucide-react";
import { DonutChart } from "@/components/charts";
import { useTranslations } from "next-intl";
import {
  categoryChartConfig,
  type CategoryData,
} from "../config/category.config";

interface CategoryDonutChartProps {
  data?: CategoryData[];
  totalLabel: string;
  totalValue?: number;
}

export const CategoryDonutChart = forwardRef<
  HTMLDivElement,
  CategoryDonutChartProps
>(function CategoryDonutChart({ data, totalLabel, totalValue: totalValueProp }, ref) {
  const { chart, totalValue: configTotalValue, translationNamespace } = categoryChartConfig;
  const t = useTranslations("Analytics");
  const totalValue = totalValueProp ?? configTotalValue;

  if (!data || data.length === 0) {
    return (
      <div
        ref={ref}
        className="relative rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]/60 p-4 xl:p-6 flex flex-col items-center justify-center gap-3"
        style={{ minHeight: `${chart.height}px` }}
      >
        <PieChart className="w-10 h-10 text-[var(--color-text-muted)] opacity-40" />
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">{t("noPaymentsYet")}</p>
        <p className="text-xs text-[var(--color-text-muted)] text-center">{t("noDataHint")}</p>
      </div>
    );
  }

  return (
    <DonutChart
      ref={ref}
      data={data}
      height={chart.height}
      innerRadius={chart.innerRadius}
      outerRadius={chart.outerRadius}
      paddingAngle={chart.paddingAngle}
      showLegend={chart.showLegend}
      translationNamespace={translationNamespace}
      valueFormatter={(value) => `${value}%`}
      totalValue={totalValue}
      totalLabel={totalLabel}
    />
  );
});
