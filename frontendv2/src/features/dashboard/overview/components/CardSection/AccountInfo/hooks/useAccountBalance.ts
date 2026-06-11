"use client";

import { useDashboardData } from "../../../../context/DashboardDataContext";

export function useAccountBalance() {
  const { payments, isLoading } = useDashboardData();

  const completedVolume = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);

  return { balance: Math.round(completedVolume * 10000) / 10000, isLoading };
}
