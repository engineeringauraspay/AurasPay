"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Filter, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FilterData {
  category: string;
  status: string;
  type: string;
}

interface TransactionFilterDialogProps {
  /** Callback when filters are applied */
  onApplyFilters?: (filters: FilterData) => void;
  /** Whether the dialog is open */
  open?: boolean;
  /** Callback when dialog open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Custom trigger element */
  trigger?: React.ReactNode;
  /** Initial filter values */
  initialFilters?: Partial<FilterData>;
}

export function TransactionFilterDialog({
  onApplyFilters,
  open,
  onOpenChange,
  trigger,
  initialFilters = {},
}: TransactionFilterDialogProps) {
  const t = useTranslations("Transactions");
  const [isOpen, setIsOpen] = useState(false);

  // Filter state
  const [filters, setFilters] = useState<FilterData>({
    category: initialFilters.category || "",
    status: initialFilters.status || "",
    type: initialFilters.type || "",
  });

  const handleOpenChange = (newOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(newOpen);
    } else {
      setIsOpen(newOpen);
    }

    if (!newOpen) {
      resetFilters();
    }
  };

  const resetFilters = () => {
    setFilters({
      category: "",
      status: "",
      type: "",
    });
  };

  const handleApplyFilters = () => {
    if (filters.category || filters.status || filters.type) {
      onApplyFilters?.(filters);
      handleOpenChange(false);
    }
  };

  const hasFilters = filters.category || filters.status || filters.type;
  const actualOpen = open !== undefined ? open : isOpen;

  const defaultTrigger = (
    <Button variant="outline" size="sm">
      <Filter className="w-4 h-4 me-2" />
      {t("filter")}
    </Button>
  );

  return (
    <Dialog open={actualOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-[var(--color-bg-secondary)] border-[var(--color-border-primary)]">
        <DialogHeader>
          <DialogTitle className="text-[var(--color-text-primary)]">
            {t("filterTransactions") || "Filter Transactions"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t("category") || "Category"}</Label>
            <Select
              value={filters.category}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={t("selectCategory") || "Select category"}
                />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="income">{t("income")}</SelectItem>
                <SelectItem value="transfer">{t("transfer")}</SelectItem>
                <SelectItem value="entertainment">
                  {t("entertainment")}
                </SelectItem>
                <SelectItem value="shopping">{t("shopping")}</SelectItem>
                <SelectItem value="food">{t("food")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("status") || "Status"}</Label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={t("selectStatus") || "Select status"}
                />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="completed">{t("completed")}</SelectItem>
                <SelectItem value="pending">{t("pending")}</SelectItem>
                <SelectItem value="failed">{t("failed")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{t("type") || "Type"}</Label>
            <Select
              value={filters.type}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectType") || "Select type"} />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="bankTransfer">
                  {t("bankTransfer")}
                </SelectItem>
                <SelectItem value="cardPayment">{t("cardPayment")}</SelectItem>
                <SelectItem value="recurringPayment">
                  {t("recurringPayment")}
                </SelectItem>
                <SelectItem value="directDeposit">
                  {t("directDeposit")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            {t("cancel") || "Cancel"}
          </Button>
          <Button onClick={handleApplyFilters} disabled={!hasFilters}>
            <Check className="w-4 h-4 me-2" />
            {t("apply") || "Apply"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
