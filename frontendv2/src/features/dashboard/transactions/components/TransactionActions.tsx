"use client";

import { DateRange } from "react-day-picker";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransactionFilterDialog } from "./TransactionFilterDialog";
import { ExportTransactionsButton } from "./ExportTransactionsButton";
import { useTransactionActions } from "./hooks/useTransactionActions";
import type { Transaction, TransactionFormData, FilterData } from "../shared";

interface TransactionActionsProps {
  transactions?: Transaction[];
  onDateRangeSelect?: (dateRange: DateRange | undefined) => void;
  onFiltersApply?: (filters: FilterData) => void;
  onExportComplete?: () => void;
  onAddTransaction?: (transaction: TransactionFormData) => void;
}

export default function TransactionActions({
  transactions = [],
  onDateRangeSelect,
  onFiltersApply,
  onExportComplete,
  onAddTransaction,
}: TransactionActionsProps) {
  const t = useTranslations("Transactions");

  const {
    handleFiltersApply,
    handleExportComplete,
  } = useTransactionActions({
    onDateRangeSelect,
    onFiltersApply,
    onExportComplete,
    onAddTransaction,
  });

  return (
    <div className="w-full mt-5 md:mt-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
      <TransactionFilterDialog onApplyFilters={handleFiltersApply} />

      <ExportTransactionsButton
        transactions={transactions}
        onExportComplete={handleExportComplete}
      />

      <Link href="/dashboard/create-payment">
        <Button variant="default" size="sm" className="w-full sm:w-auto">
          <Plus className="w-4 h-4 me-2" />
          {t("addTransaction") || "Create Payment Link"}
        </Button>
      </Link>
    </div>
  );
}
