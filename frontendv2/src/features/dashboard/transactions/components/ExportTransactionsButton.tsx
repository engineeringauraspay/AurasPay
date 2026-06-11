"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Download, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface Transaction {
  id: string;
  name: string;
  type: string;
  amount: number;
  isIncoming: boolean;
  date: string;
  category: string;
  status: string;
}

interface ExportTransactionsButtonProps {
  /** Array of transactions to export */
  transactions?: Transaction[];
  /** Callback when export is completed */
  onExportComplete?: () => void;
  /** Custom button text */
  buttonText?: string;
  /** Custom filename prefix */
  filenamePrefix?: string;
}

export function ExportTransactionsButton({
  transactions = [],
  onExportComplete,
  buttonText,
  filenamePrefix = "transactions",
}: ExportTransactionsButtonProps) {
  const t = useTranslations("Transactions");
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);

  const handleExport = () => {
    if (transactions.length === 0) {
      setIsSuccessDialogOpen(true);
      return;
    }

    try {
      // Create CSV content with proper escaping
      const headers = [
        "Date",
        "Description",
        "Type",
        "Category",
        "Amount",
        "Status",
      ];
      const csvContent = [
        headers.join(","),
        ...transactions.map((transaction) =>
          [
            new Date(transaction.date).toLocaleDateString(),
            `"${transaction.name.replace(/"/g, '""')}"`, // Escape quotes
            `"${transaction.type.replace(/"/g, '""')}"`,
            `"${transaction.category.replace(/"/g, '""')}"`,
            `${transaction.isIncoming ? "+" : "-"}${transaction.amount}`,
            `"${transaction.status.replace(/"/g, '""')}"`,
          ].join(",")
        ),
      ].join("\n");

      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `${filenamePrefix}_${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Show success notification
      setIsSuccessDialogOpen(true);
      onExportComplete?.();
    } catch (error) {
      console.error("Export failed:", error);
      // In a real app, you might want to show an error notification
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleExport}>
        <Download className="w-4 h-4 me-2" />
        {buttonText || t("export")}
      </Button>

      {/* Export Success/No Data Dialog */}
      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              {transactions.length === 0
                ? t("noDataToExport") || "No Data to Export"
                : t("exportSuccessful") || "Export Successful"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-[var(--color-text-secondary)]">
              {transactions.length === 0
                ? t("noDataToExportMessage") ||
                  "There are no transactions to export. Add some transactions first."
                : t("exportSuccessMessage") ||
                  "Your transactions have been successfully exported to CSV file."}
            </p>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsSuccessDialogOpen(false)}>
              {t("ok") || "OK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
