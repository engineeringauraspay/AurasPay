"use client";

import { useMemo } from "react";
import { CheckCircle, Clock, Hash, TrendingUp } from "lucide-react";
import type { StatData } from "@/components";
import type { Transaction } from "../../../shared";
import type { PaymentStats } from "./useTransactionsState";

function fmtAmt(n: number) {
  if (n === 0) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toFixed(4);
}

export function useTransactionsStats(
  transactions: Transaction[],
  _t: (key: string) => string,
  paymentStats?: PaymentStats | null
): StatData[] {
  return useMemo(() => {
    const totalLinks = paymentStats?.totalLinks ?? transactions.length;
    const completedCount = paymentStats?.completedCount ?? transactions.filter((tx) => tx.status === "completed").length;
    const pendingCount = paymentStats?.pendingCount ?? transactions.filter((tx) => tx.status === "pending").length;
    const totalVolume = paymentStats?.totalVolume ?? transactions.filter((tx) => tx.isIncoming).reduce((s, tx) => s + tx.amount, 0);

    return [
      {
        id: "totalLinks",
        title: "Total Payment Links",
        value: String(totalLinks),
        isPositive: true,
        showChange: false,
        icon: <Hash className="w-5 h-5" />,
      },
      {
        id: "totalVolume",
        title: "Total Volume Received",
        value: fmtAmt(totalVolume),
        isPositive: true,
        showChange: false,
        icon: <TrendingUp className="w-5 h-5" />,
      },
      {
        id: "completed",
        title: "Completed",
        value: String(completedCount),
        isPositive: true,
        showChange: false,
        icon: <CheckCircle className="w-5 h-5" />,
      },
      {
        id: "pending",
        title: "Pending",
        value: String(pendingCount),
        isPositive: false,
        showChange: false,
        icon: <Clock className="w-5 h-5" />,
      },
    ];
  }, [transactions, paymentStats]);
}
