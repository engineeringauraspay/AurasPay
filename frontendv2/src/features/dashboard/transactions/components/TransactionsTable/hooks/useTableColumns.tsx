"use client";

import {
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
  Eye,
  Download,
  ArrowUpDown,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSelector } from "react-redux";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Dropdown from "@/components/dropdown";
import { RootState } from "@/store/store";
import { paymentsAPI } from "@/services/api";
import { downloadInvoice } from "@/utils/invoiceGenerator";
import { Transaction } from "../types";
import { formatDate } from "../utils";

interface UseTableColumnsProps {
  onTransactionSelect?: (transaction: Transaction) => void;
}

export function useTableColumns({ onTransactionSelect }: UseTableColumnsProps) {
  const t = useTranslations("Transactions");
  const router = useRouter();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleDownload = async (id: string) => {
    try {
      const res = await paymentsAPI.getPayment(id);
      const payment = res.data.data.payment;
      const merchantInfo = {
        name: user?.name || "",
        companyName: (user as unknown as Record<string, unknown>)?.companyName as string || "",
        legalTradeName: (user as unknown as Record<string, unknown>)?.legalTradeName as string || "",
        registeredAddress: (user as unknown as Record<string, unknown>)?.registeredAddress as string || "",
        companyMobile: (user as unknown as Record<string, unknown>)?.companyMobile as string || "",
        taxNumber: (user as unknown as Record<string, unknown>)?.taxNumber as string || "",
        location: (user as unknown as Record<string, unknown>)?.location as string || "",
        city: (user as unknown as Record<string, unknown>)?.city as string || "",
        email: user?.email || "",
      };
      downloadInvoice(payment, merchantInfo, null);
    } catch {
      // silent fail — user can use the detail page as fallback
    }
  };

  const formatAmount = (amount: number, isIncoming: boolean) => {
    const sign = isIncoming ? "+" : "-";
    const formatted =
      amount >= 1000
        ? amount.toLocaleString("en-US", { maximumFractionDigits: 2 })
        : amount.toFixed(4);
    return (
      <span
        dir="ltr"
        className={`font-medium ${
          isIncoming
            ? "text-[var(--color-success)]"
            : "text-[var(--color-text-primary)]"
        }`}
      >
        {sign}{formatted}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();

    let variant: "default" | "success" | "warning" | "error" = "default";
    if (
      statusLower === "completed" ||
      statusLower === t("completed").toLowerCase()
    ) {
      variant = "success";
    } else if (
      statusLower === "pending" ||
      statusLower === t("pending").toLowerCase()
    ) {
      variant = "warning";
    } else if (
      statusLower === "failed" ||
      statusLower === t("failed").toLowerCase()
    ) {
      variant = "error";
    }

    return (
      <Badge variant={variant} size="sm">
        {status}
      </Badge>
    );
  };

  const getCategoryBadge = (category: string) => {
    return (
      <Badge variant="outline" size="sm">
        {category}
      </Badge>
    );
  };

  const columns: ColumnDef<Transaction>[] = [
    {
      id: "transaction",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 hover:bg-transparent"
        >
          {t("description")}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorFn: (row) => `${row.name} ${row.type}`,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-full ${
              row.original.isIncoming ? "bg-green-500/20" : "bg-red-500/20"
            }`}
          >
            {row.original.isIncoming ? (
              <ArrowDownLeft className="w-4 h-4 text-green-400" />
            ) : (
              <ArrowUpRight className="w-4 h-4 text-red-400" />
            )}
          </div>
          <div>
            <div className="text-[var(--color-text-primary)] font-medium">
              {row.original.name}
            </div>
            <div className="text-[var(--color-text-muted)] text-sm">
              {row.original.type}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 hover:bg-transparent"
        >
          {t("amount")}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) =>
        formatAmount(row.original.amount, row.original.isIncoming),
      sortingFn: (rowA, rowB) => {
        return rowA.original.amount - rowB.original.amount;
      },
    },
    {
      accessorKey: "category",
      header: t("category"),
      cell: ({ row }) => getCategoryBadge(row.original.category),
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "status",
      header: t("status"),
      cell: ({ row }) => getStatusBadge(row.original.status),
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 hover:bg-transparent"
        >
          {t("date")}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-[var(--color-text-secondary)]">
          {formatDate(row.original.date)}
        </span>
      ),
      sortingFn: (rowA, rowB) => {
        const dateA = new Date(rowA.original.date);
        const dateB = new Date(rowB.original.date);
        return dateA.getTime() - dateB.getTime();
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const actionItems = [
          {
            id: "view",
            label: t("viewDetails"),
            icon: <Eye className="w-4 h-4" />,
            onClick: () => {
              onTransactionSelect?.(row.original);
              router.push(`/dashboard/payments/${row.original.id}`);
            },
          },
          {
            id: "download",
            label: t("download"),
            icon: <Download className="w-4 h-4" />,
            onClick: () => handleDownload(row.original.id),
          },
        ];

        return (
          <div className="flex items-center justify-end">
            <Dropdown
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-60 hover:opacity-100"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              }
              items={actionItems}
              placement="bottom-right"
              modal={false}
            />
          </div>
        );
      },
    },
  ];

  return columns;
}
