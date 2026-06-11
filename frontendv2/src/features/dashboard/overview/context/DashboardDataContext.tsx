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

interface DashboardContextValue {
  payments: Payment[];
  isLoading: boolean;
}

const DashboardDataContext = createContext<DashboardContextValue>({
  payments: [],
  isLoading: true,
});

export function DashboardDataProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    paymentsAPI
      .getPayments({ limit: 50 })
      .then((res) => {
        setPayments(res.data.data?.payments ?? []);
      })
      .catch(() => setPayments([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <DashboardDataContext.Provider value={{ payments, isLoading }}>
      {children}
    </DashboardDataContext.Provider>
  );
}

export function useDashboardData() {
  return useContext(DashboardDataContext);
}

// ── Helpers used by multiple widgets ──────────────────────────────────────────

export function getLast7DaysSeries(payments: Payment[]) {
  const days: { date: string; value: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
    const key = d.toISOString().slice(0, 10);
    const value = payments
      .filter((p) => p.status === "COMPLETED" && p.createdAt.slice(0, 10) === key)
      .reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);
    days.push({ date: label, value });
  }
  return days;
}

const NETWORK_META: Record<string, { color: string; label: string }> = {
  ETH:  { color: "#627EEA", label: "Ethereum" },
  BNB:  { color: "#F3BA2F", label: "BNB Chain" },
  SOL:  { color: "#9945FF", label: "Solana" },
  TRX:  { color: "#FF0013", label: "Tron" },
  USDT: { color: "#26A17B", label: "USDT" },
  USDC: { color: "#2775CA", label: "USDC" },
};

export function getNetworkBreakdown(payments: Payment[]) {
  const map: Record<string, { total: number; completed: number; count: number }> = {};
  payments.forEach((p) => {
    const n = p.network?.toUpperCase() || "OTHER";
    if (!map[n]) map[n] = { total: 0, completed: 0, count: 0 };
    map[n].count++;
    const amt = parseFloat(p.amount || "0");
    map[n].total += amt;
    if (p.status === "COMPLETED") map[n].completed += amt;
  });

  return Object.entries(map)
    .filter(([, v]) => v.total > 0)
    .map(([network, v]) => ({
      category: network,
      value: Math.round(v.completed * 100) / 100,
      growth: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0,
      color: NETWORK_META[network]?.color ?? "#6B7280",
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}
