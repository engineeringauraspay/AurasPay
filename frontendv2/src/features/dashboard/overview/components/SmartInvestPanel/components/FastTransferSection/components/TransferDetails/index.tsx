"use client";

import { IconDots } from "@tabler/icons-react";
import { Table, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { transferDetails } from "../../../../config/smartInvest.config";

interface TransferDetailsProps {
  t: (key: string) => string;
}

/**
 * Transfer details form showing from, to, amount and CVV fields
 */
export function TransferDetails({ t }: TransferDetailsProps) {
  return (
    <div className="mb-4 sm:mb-6">
      <Table>
        <TableBody>
          {/* From */}
          <TableRow className="px-3">
            <TableCell className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] font-normal py-2 ps-3">
              {t("Dashboard.from") || "From"}
            </TableCell>
            <TableCell className="text-[var(--color-text-primary)] text-[12px] sm:text-[13px] font-normal py-2 text-center">
              {transferDetails.from.card}
            </TableCell>
            <TableCell className="text-[var(--color-text-primary)] text-[13px] sm:text-[14px] font-medium py-2 pe-3 text-end">
              {transferDetails.from.balance}
            </TableCell>
          </TableRow>

          {/* To */}
          <TableRow>
            <TableCell className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] font-normal py-2 ps-3">
              {t("Dashboard.to") || "To"}
            </TableCell>
            <TableCell
              className="text-[var(--color-text-primary)] text-[12px] sm:text-[13px] font-normal py-2 pe-3 text-end"
              colSpan={2}
            >
              {transferDetails.to.card}
            </TableCell>
          </TableRow>

          {/* Amount and CVV */}
          <TableRow className="border-0">
            <TableCell className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] font-normal py-2 ps-3 border-b border-[var(--color-border-primary)]">
              {t("Dashboard.amount") || "Amount"}
            </TableCell>
            <TableCell className="text-[var(--color-text-primary)] text-[12px] sm:text-[13px] font-normal py-2 text-center border-b border-[var(--color-border-primary)]">
              {transferDetails.amount}
            </TableCell>
            <TableCell className="py-2 pe-3 text-end border-b border-[var(--color-border-primary)]">
              <span className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] font-normal">
                {t("Dashboard.cvv") || "CVV"}
              </span>
              <IconDots
                size={14}
                className="text-[var(--color-text-muted)] inline-block ms-2"
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
