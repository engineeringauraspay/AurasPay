"use client";

import {
  flexRender,
  Table as TableType,
  HeaderGroup,
  Header,
  Row,
  Cell,
} from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction } from "../../types";

interface DesktopTableProps {
  table: TableType<Transaction>;
  columnsLength: number;
}

/**
 * Desktop table view for transactions
 * Responsive: horizontally scrollable on mobile
 */
export function DesktopTable({ table, columnsLength }: DesktopTableProps) {
  const t = useTranslations("Transactions");

  return (
    <div className="rounded-md border border-[var(--color-border-primary)] overflow-x-auto">
      <Table>
        <TableHeader>
          {table
            .getHeaderGroups()
            .map((headerGroup: HeaderGroup<Transaction>) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(
                  (header: Header<Transaction, unknown>) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                )}
              </TableRow>
            ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row: Row<Transaction>) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row
                  .getVisibleCells()
                  .map((cell: Cell<Transaction, unknown>) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columnsLength} className="h-24 text-center">
                {t("noResults") || "No results found."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
