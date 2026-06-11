"use client";

import { useState } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
} from "@tanstack/react-table";
import { TransactionsTableProps } from "./types";
import { useTableColumns } from "./hooks";
import {
  DataTable,
  SearchAndFilters,
  TablePagination,
  LoadingState,
} from "./components";

/**
 * TransactionsTable - Main transactions table component
 * Features: sorting, filtering, pagination, and responsive design
 */
export function TransactionsTable({
  transactions,
  onTransactionSelect,
  isLoading = false,
}: TransactionsTableProps) {
  // Table state
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");

  // Get table columns
  const columns = useTableColumns({ onTransactionSelect });

  // Clear all filters
  const clearAllFilters = () => {
    setGlobalFilter("");
    setColumnFilters([]);
  };

  const table = useReactTable({
    data: transactions,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="w-full max-w-full overflow-hidden space-y-3 lg:space-y-4">
      {/* Search and Filters */}
      <SearchAndFilters
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        clearAllFilters={clearAllFilters}
      />

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <DataTable table={table} columnsLength={columns.length} />
      </div>

      {/* Pagination */}
      <TablePagination table={table} />
    </div>
  );
}

export default TransactionsTable;
