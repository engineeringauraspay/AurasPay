"use client";

import { useMemo } from "react";
import {
  generateChartData,
  getXAxisLabels,
  calculateYDomain,
  type TimeFrame,
  type RevenueDataPoint,
} from "../config/revenue.config";
import {
  useAnalyticsData,
  getVolumeTimeSeries,
} from "../../../context/AnalyticsDataContext";

interface UseRevenueDataOptions {
  activeTab: TimeFrame;
  translate: (key: string) => string;
}

interface UseRevenueDataReturn {
  chartData: RevenueDataPoint[];
  xAxisLabels: string[];
  yDomain: [number, number];
  hasRealData: boolean;
}

export function useRevenueData({ activeTab, translate }: UseRevenueDataOptions): UseRevenueDataReturn {
  const { payments, isLoading } = useAnalyticsData();

  const { chartData, hasRealData } = useMemo(() => {
    if (isLoading) return { chartData: [] as RevenueDataPoint[], hasRealData: false };
    const real = getVolumeTimeSeries(payments, activeTab);
    const hasData = real.some((p) => p.revenue > 0 || p.expenses > 0);
    return { chartData: real as RevenueDataPoint[], hasRealData: hasData };
  }, [payments, isLoading, activeTab]);

  const xAxisLabels = useMemo(
    () => getXAxisLabels(activeTab, translate, chartData),
    [activeTab, chartData, translate]
  );

  const yDomain = useMemo(() => calculateYDomain(chartData), [chartData]);

  return { chartData, xAxisLabels, yDomain, hasRealData };
}
