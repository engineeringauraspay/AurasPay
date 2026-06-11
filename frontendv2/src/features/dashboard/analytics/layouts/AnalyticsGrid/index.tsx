"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { TrendingUp, CheckCircle, Clock, Hash } from "lucide-react";

import { PageHeader, PageTitle } from "@/components";
import { AnalyticsStats, AnalyticsCharts } from "./components";
import {
  AnalyticsDataProvider,
  useAnalyticsData,
  getAnalyticsStats,
} from "../../context/AnalyticsDataContext";

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toFixed(4);
}

function AnalyticsContent() {
  const t = useTranslations("Analytics");
  const { payments, isLoading, apiStats } = useAnalyticsData();
  const stats = isLoading ? null : getAnalyticsStats(payments);

  const totalLinks = apiStats?.totalLinks ?? stats?.txCount ?? 0;
  const totalVolume = apiStats?.totalVolume ?? stats?.totalVolume ?? 0;
  const completedCount = apiStats?.completedCount ?? stats?.completedCount ?? 0;
  const pendingCount = apiStats?.pendingCount ?? (stats ? stats.txCount - stats.completedCount : 0);

  const statCards = [
    {
      id: "volume",
      title: "Total Volume Received",
      value: isLoading ? "—" : fmt(totalVolume),
      change: 0,
      isPositive: true,
      showChange: false,
      icon: <TrendingUp className="w-5 h-5" />,
    },
    {
      id: "totalLinks",
      title: "Total Payment Links",
      value: isLoading ? "—" : String(totalLinks),
      change: 0,
      isPositive: true,
      showChange: false,
      icon: <Hash className="w-5 h-5" />,
    },
    {
      id: "completed",
      title: "Completed",
      value: isLoading ? "—" : String(completedCount),
      change: 0,
      isPositive: true,
      showChange: false,
      icon: <CheckCircle className="w-5 h-5" />,
    },
    {
      id: "pending",
      title: "Pending",
      value: isLoading ? "—" : String(pendingCount),
      change: 0,
      isPositive: false,
      showChange: false,
      icon: <Clock className="w-5 h-5" />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        leftSection={<PageTitle title={t("title")} subtitle={t("subtitle")} />}
      />
      <AnalyticsStats stats={statCards} />
      <AnalyticsCharts />
    </div>
  );
}

export function AnalyticsGrid() {
  return (
    <AnalyticsDataProvider>
      <AnalyticsContent />
    </AnalyticsDataProvider>
  );
}
