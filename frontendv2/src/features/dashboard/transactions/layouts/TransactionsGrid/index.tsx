"use client";

import { useTranslations } from "next-intl";

import { PageHeader, PageTitle } from "@/components";
import { useTransactionsState, useTransactionsStats } from "./hooks";
import { TransactionsStats, TransactionsContent } from "./components";

export function TransactionsGrid() {
  const t = useTranslations("Transactions");

  const {
    transactions,
    isLoading,
    paymentStats,
    handleTransactionSelect,
    handleDateRangeSelect,
    handleFiltersApply,
    handleExportComplete,
    handleAddTransaction,
  } = useTransactionsState({ t });

  const stats = useTransactionsStats(transactions, t, paymentStats);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        leftSection={<PageTitle title={t("title")} subtitle={t("subtitle")} />}
      />

      {/* Stats Grid */}
      <TransactionsStats stats={stats} />

      {/* Transactions Content */}
      <TransactionsContent
        transactions={transactions}
        isLoading={isLoading}
        onTransactionSelect={handleTransactionSelect}
        onDateRangeSelect={handleDateRangeSelect}
        onFiltersApply={handleFiltersApply}
        onExportComplete={handleExportComplete}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}
