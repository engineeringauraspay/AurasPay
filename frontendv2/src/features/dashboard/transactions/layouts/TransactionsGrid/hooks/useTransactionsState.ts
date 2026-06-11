"use client";

import { useState, useCallback, useEffect } from "react";
import { DateRange } from "react-day-picker";
import type { Transaction, FilterData } from "../../../shared";
import { paymentsAPI } from "@/services/api";

interface UseTransactionsStateOptions {
  t: (key: string) => string;
}

export interface PaymentStats {
  totalLinks: number;
  completedCount: number;
  pendingCount: number;
  totalVolume: number;
}

function mapStatus(s: string): string {
  const l = s.toLowerCase();
  if (l === "completed") return "completed";
  if (l === "pending") return "pending";
  return "failed";
}

export function useTransactionsState({ t }: UseTransactionsStateOptions) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange | undefined>();
  const [paymentStats, setPaymentStats] = useState<PaymentStats | null>(null);

  useEffect(() => {
    paymentsAPI
      .getPayments({ limit: 100 })
      .then((res) => {
        const payments: Transaction[] = (res.data.data?.payments ?? []).map(
          (p: {
            id: string;
            publicId?: string;
            status: string;
            amount: string;
            currency?: string;
            network?: string;
            createdAt: string;
            description?: string;
          }) => ({
            id: p.id,
            name:
              p.description ||
              `Payment #${(p.publicId ?? p.id).slice(0, 8)}`,
            type: p.network ?? "Crypto",
            amount: parseFloat(p.amount || "0"),
            isIncoming: p.status === "COMPLETED",
            date: p.createdAt,
            category: p.network?.toUpperCase() ?? "—",
            status: mapStatus(p.status),
          })
        );
        setTransactions(payments);
        const totalLinks = res.data.data?.pagination?.totalItems ?? payments.length;
        setPaymentStats((prev) => ({ completedCount: 0, pendingCount: 0, totalVolume: 0, ...prev, totalLinks }));
      })
      .catch(() => setTransactions([]))
      .finally(() => setIsLoading(false));

    paymentsAPI
      .getStats()
      .then((res) => {
        const counts = res.data.data?.paymentCounts ?? {};
        const volume = parseFloat(String(res.data.data?.totalAmountReceived ?? "0"));
        setPaymentStats((prev) => ({
          totalLinks: prev?.totalLinks ?? 0,
          completedCount: counts.completed ?? 0,
          pendingCount: counts.pending ?? 0,
          totalVolume: volume,
        }));
      })
      .catch(() => {});
  }, []);

  const handleTransactionSelect = useCallback((transaction: Transaction) => {
    void transaction;
  }, []);

  const handleDateRangeSelect = useCallback((dateRange: DateRange | undefined) => {
    setSelectedDateRange(dateRange);
  }, []);

  const handleFiltersApply = useCallback((filters: FilterData) => {
    void filters;
  }, []);

  const handleExportComplete = useCallback(() => {}, []);

  const handleAddTransaction = useCallback(() => {}, []);

  return {
    transactions,
    isLoading,
    selectedDateRange,
    paymentStats,
    handleTransactionSelect,
    handleDateRangeSelect,
    handleFiltersApply,
    handleExportComplete,
    handleAddTransaction,
  };
}
