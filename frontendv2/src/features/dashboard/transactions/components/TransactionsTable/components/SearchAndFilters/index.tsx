"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { ColumnFiltersState, ColumnFilter } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/Input";
import { QuickFilter } from "../../types";

interface SearchAndFiltersProps {
  globalFilter: string;
  setGlobalFilter: (value: string) => void;
  columnFilters: ColumnFiltersState;
  setColumnFilters: (filters: ColumnFiltersState) => void;
  clearAllFilters: () => void;
}

/**
 * SearchAndFilters - Search bar and quick filter badges
 */
export function SearchAndFilters({
  globalFilter,
  setGlobalFilter,
  columnFilters,
  setColumnFilters,
  clearAllFilters,
}: SearchAndFiltersProps) {
  const t = useTranslations("Transactions");

  // Quick filter options
  const quickFilters: QuickFilter[] = [
    { label: t("income"), key: "income", category: t("income") },
    { label: t("transfer"), key: "transfer", category: t("transfer") },
    {
      label: t("entertainment"),
      key: "entertainment",
      category: t("entertainment"),
    },
    { label: t("shopping"), key: "shopping", category: t("shopping") },
    { label: t("food"), key: "food", category: t("food") },
    { label: t("pending"), key: "pending", status: t("pending") },
    { label: t("completed"), key: "completed", status: t("completed") },
  ];

  // Toggle category filter
  const toggleFilter = (filter: QuickFilter) => {
    if (filter.category) {
      const currentFilters =
        (columnFilters.find((f: ColumnFilter) => f.id === "category")
          ?.value as string[]) || [];
      const newFilters = currentFilters.includes(filter.category)
        ? currentFilters.filter((c) => c !== filter.category)
        : [...currentFilters, filter.category];

      setColumnFilters([
        ...columnFilters.filter((f: ColumnFilter) => f.id !== "category"),
        ...(newFilters.length > 0
          ? [{ id: "category", value: newFilters }]
          : []),
      ]);
    } else if (filter.status) {
      const currentFilters =
        (columnFilters.find((f: ColumnFilter) => f.id === "status")
          ?.value as string[]) || [];
      const newFilters = currentFilters.includes(filter.status)
        ? currentFilters.filter((s) => s !== filter.status)
        : [...currentFilters, filter.status];

      setColumnFilters([
        ...columnFilters.filter((f: ColumnFilter) => f.id !== "status"),
        ...(newFilters.length > 0 ? [{ id: "status", value: newFilters }] : []),
      ]);
    }
  };

  // Check if filter is active
  const isFilterActive = (filter: QuickFilter) => {
    if (filter.category) {
      const categoryFilters =
        (columnFilters.find((f: ColumnFilter) => f.id === "category")
          ?.value as string[]) || [];
      return categoryFilters.includes(filter.category);
    }
    if (filter.status) {
      const statusFilters =
        (columnFilters.find((f: ColumnFilter) => f.id === "status")
          ?.value as string[]) || [];
      return statusFilters.includes(filter.status);
    }
    return false;
  };

  return (
    <div className="space-y-3 lg:space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--color-text-muted)] w-4 h-4" />
          <Input
            type="text"
            placeholder={t("search") || "Search..."}
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-10 pr-4"
            size="sm"
          />
        </div>

        {/* Clear filters button */}
        {(globalFilter || columnFilters.length > 0) && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            className="text-sm w-full lg:w-auto"
          >
            <X className="w-4 h-4 me-1" />
            {t("clearAll") || "Clear all"}
          </Button>
        )}
      </div>

      {/* Quick Filters */}
      <div className="space-y-2 lg:space-y-3">
        <span className="text-sm text-[var(--color-text-muted)] font-medium">
          {t("quickFilters") || "Quick filters:"}
        </span>

        <div className="flex items-center gap-1.5 lg:gap-2 flex-wrap">
          {quickFilters.map((filter) => (
            <Badge
              key={filter.key}
              variant={isFilterActive(filter) ? "primary" : "outline"}
              className="cursor-pointer text-xs lg:text-sm"
              onClick={() => toggleFilter(filter)}
            >
              {filter.label}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SearchAndFilters;
