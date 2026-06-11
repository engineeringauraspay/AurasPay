"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { paymentsAPI } from "@/services/api";

export interface Payment {
  id: string;
  publicId: string;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | "FAILED";
  amount: string;
  currency: string;
  network: string;
  createdAt: string;
  description?: string;
}

export interface ApiStats {
  totalLinks: number;
  completedCount: number;
  pendingCount: number;
  totalVolume: number;
}

interface AnalyticsContextValue {
  payments: Payment[];
  isLoading: boolean;
  apiStats: ApiStats | null;
}

const AnalyticsDataContext = createContext<AnalyticsContextValue>({
  payments: [],
  isLoading: true,
  apiStats: null,
});

export function AnalyticsDataProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiStats, setApiStats] = useState<ApiStats | null>(null);

  useEffect(() => {
    paymentsAPI
      .getPayments({ limit: 200 })
      .then((res) => {
        setPayments(res.data.data?.payments ?? []);
        const total = res.data.data?.pagination?.totalItems;
        if (total !== undefined) {
          setApiStats((prev) => ({ completedCount: 0, pendingCount: 0, totalVolume: 0, ...prev, totalLinks: total }));
        }
      })
      .catch(() => setPayments([]))
      .finally(() => setIsLoading(false));

    paymentsAPI
      .getStats()
      .then((res) => {
        const counts = res.data.data?.paymentCounts ?? {};
        const volume = parseFloat(String(res.data.data?.totalAmountReceived ?? "0"));
        setApiStats((prev) => ({
          totalLinks: prev?.totalLinks ?? 0,
          completedCount: counts.completed ?? 0,
          pendingCount: counts.pending ?? 0,
          totalVolume: volume,
        }));
      })
      .catch(() => {});
  }, []);

  return (
    <AnalyticsDataContext.Provider value={{ payments, isLoading, apiStats }}>
      {children}
    </AnalyticsDataContext.Provider>
  );
}

export function useAnalyticsData() {
  return useContext(AnalyticsDataContext);
}

// ── Stat helpers ────────────────────────────────────────────────────────────

export function getAnalyticsStats(payments: Payment[]) {
  const completed = payments.filter((p) => p.status === "COMPLETED");
  const pending = payments.filter((p) => p.status === "PENDING");
  const totalVolume = completed.reduce((s, p) => s + parseFloat(p.amount || "0"), 0);
  const pendingVolume = pending.reduce((s, p) => s + parseFloat(p.amount || "0"), 0);
  const completionRate = payments.length > 0 ? (completed.length / payments.length) * 100 : 0;
  return {
    totalVolume,
    pendingVolume,
    completionRate,
    txCount: payments.length,
    completedCount: completed.length,
  };
}

// ── Weekly activity (last 7 days) ───────────────────────────────────────────

export function getWeeklyActivity(payments: Payment[]) {
  const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const DAY_SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    const dayPayments = payments.filter((p) => p.createdAt.slice(0, 10) === key);
    const amount = dayPayments
      .filter((p) => p.status === "COMPLETED")
      .reduce((s, p) => s + parseFloat(p.amount || "0"), 0);
    result.push({
      day: DAY_NAMES[dow],
      dayShort: DAY_SHORT[dow],
      transactions: dayPayments.length,
      amount: Math.round(amount * 100) / 100,
    });
  }
  return result;
}

// ── Network donut ────────────────────────────────────────────────────────────

const NETWORK_COLORS: Record<string, string> = {
  ETH: "#627EEA",
  BNB: "#F3BA2F",
  SOL: "#9945FF",
  TRX: "#FF0013",
  USDT: "#26A17B",
  USDC: "#2775CA",
};

export function getNetworkDonut(payments: Payment[]) {
  const map: Record<string, number> = {};
  payments.forEach((p) => {
    const n = p.network?.toUpperCase() || "OTHER";
    map[n] = (map[n] ?? 0) + 1;
  });
  const total = Object.values(map).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(map)
    .map(([name, count]) => ({
      name,
      value: Math.round((count / total) * 100),
      color: NETWORK_COLORS[name] ?? "#6B7280",
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

// ── Volume time series (completed vs pending) ────────────────────────────────

type TimeFrame = "daily" | "weekly" | "monthly" | "yearly";
type Point = { period: string; revenue: number; expenses: number; [key: string]: string | number };

export function getVolumeTimeSeries(payments: Payment[], timeFrame: TimeFrame): Point[] {
  if (timeFrame === "daily") {
    const hours: Record<number, { rev: number; pend: number }> = {};
    for (let h = 0; h < 24; h++) hours[h] = { rev: 0, pend: 0 };
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 23, 0, 0, 0);
    payments.forEach((p) => {
      const d = new Date(p.createdAt);
      if (d >= cutoff) {
        const h = d.getHours();
        const amt = parseFloat(p.amount || "0");
        if (p.status === "COMPLETED") hours[h].rev += amt;
        else if (p.status === "PENDING") hours[h].pend += amt;
      }
    });
    return Object.entries(hours).map(([h, v]) => ({
      period: `${h}:00`,
      revenue: Math.round(v.rev * 100) / 100,
      expenses: Math.round(v.pend * 100) / 100,
    }));
  }

  if (timeFrame === "weekly") {
    const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const buckets: Record<string, { rev: number; pend: number; label: string }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      buckets[key] = { rev: 0, pend: 0, label: DAY[d.getDay()] };
    }
    payments.forEach((p) => {
      const key = p.createdAt.slice(0, 10);
      if (buckets[key]) {
        const amt = parseFloat(p.amount || "0");
        if (p.status === "COMPLETED") buckets[key].rev += amt;
        else if (p.status === "PENDING") buckets[key].pend += amt;
      }
    });
    return Object.values(buckets).map((v) => ({
      period: v.label,
      revenue: Math.round(v.rev * 100) / 100,
      expenses: Math.round(v.pend * 100) / 100,
    }));
  }

  if (timeFrame === "monthly") {
    const MO = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const buckets: Record<number, { rev: number; pend: number }> = {};
    for (let m = 0; m < 12; m++) buckets[m] = { rev: 0, pend: 0 };
    payments.forEach((p) => {
      const m = new Date(p.createdAt).getMonth();
      const amt = parseFloat(p.amount || "0");
      if (p.status === "COMPLETED") buckets[m].rev += amt;
      else if (p.status === "PENDING") buckets[m].pend += amt;
    });
    return Object.entries(buckets).map(([m, v]) => ({
      period: MO[Number(m)],
      revenue: Math.round(v.rev * 100) / 100,
      expenses: Math.round(v.pend * 100) / 100,
    }));
  }

  // yearly
  const buckets: Record<string, { rev: number; pend: number }> = {};
  payments.forEach((p) => {
    const y = new Date(p.createdAt).getFullYear().toString();
    if (!buckets[y]) buckets[y] = { rev: 0, pend: 0 };
    const amt = parseFloat(p.amount || "0");
    if (p.status === "COMPLETED") buckets[y].rev += amt;
    else if (p.status === "PENDING") buckets[y].pend += amt;
  });
  return Object.entries(buckets)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([y, v]) => ({
      period: y,
      revenue: Math.round(v.rev * 100) / 100,
      expenses: Math.round(v.pend * 100) / 100,
    }));
}
