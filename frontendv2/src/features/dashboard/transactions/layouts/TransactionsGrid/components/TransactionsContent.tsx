"use client";

import { useTranslations } from "next-intl";
import { DateRange } from "react-day-picker";
import { Card } from "@/components/ui/card";
import { TransactionsTable, TransactionActions } from "../../../components";
import type {
  Transaction,
  TransactionFormData,
  FilterData,
} from "../../../shared";

interface TransactionsContentProps {
  transactions: Transaction[];
  isLoading: boolean;
  onTransactionSelect: (transaction: Transaction) => void;
  onDateRangeSelect: (dateRange: DateRange | undefined) => void;
  onFiltersApply: (filters: FilterData) => void;
  onExportComplete: () => void;
  onAddTransaction: (data: TransactionFormData) => void;
}

/**
 * TransactionsContent - Main transactions table with actions
 */
export function TransactionsContent({
  transactions,
  isLoading,
  onTransactionSelect,
  onDateRangeSelect,
  onFiltersApply,
  onExportComplete,
  onAddTransaction,
}: TransactionsContentProps) {
  const t = useTranslations("Transactions");

  return (
    <Card variant="default" size="lg" className="overflow-hidden p-3 md:p-6">
      <div className="p-0 md:p-6 border-b border-[var(--color-border-primary)]">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div>
            <h2 className="text-[var(--color-text-primary)] text-xl font-semibold mb-2">
              {t("transactionHistory")}
            </h2>
            <p className="text-[var(--color-text-muted)] text-sm">
              {t("transactionHistoryDesc")}
            </p>
          </div>

          <TransactionActions
            transactions={transactions}
            onDateRangeSelect={onDateRangeSelect}
            onFiltersApply={onFiltersApply}
            onExportComplete={onExportComplete}
            onAddTransaction={onAddTransaction}
          />
        </div>
      </div>

      <div className="p-0 md:p-6 mt-6 md:mt-0">
        <TransactionsTable
          transactions={transactions}
          onTransactionSelect={onTransactionSelect}
          isLoading={isLoading}
        />
      </div>
    </Card>
  );
}
