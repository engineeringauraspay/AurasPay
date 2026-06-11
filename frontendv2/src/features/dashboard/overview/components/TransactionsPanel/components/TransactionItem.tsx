"use client";

import { IconArrowUpRight, IconArrowDownLeft } from "@tabler/icons-react";

interface TransactionItemProps {
  name: string;
  type: string;
  amount: string;
  isIncoming: boolean;
}

/**
 * Individual transaction item display
 */
export function TransactionItem({
  name,
  type,
  amount,
  isIncoming,
}: TransactionItemProps) {
  return (
    <div className="flex items-center gap-2 sm:gap-3 py-2.5 sm:py-3 px-2.5 sm:px-3 -mx-2.5 sm:-mx-3 rounded-xl cursor-pointer transition-colors hover:bg-[var(--color-bg-hover)]/50 active:bg-[var(--color-bg-hover)]">
      <div className="flex items-center justify-center p-1.5 sm:p-2 rounded-full w-9 h-9 sm:w-10 sm:h-10 bg-[var(--color-text-secondary)]/15 text-[var(--color-text-muted)]">
        {isIncoming ? (
          <IconArrowDownLeft
            className="w-4 h-4 sm:w-5 sm:h-5 rtl:scale-x-[-1]"
            stroke={2}
          />
        ) : (
          <IconArrowUpRight
            className="w-4 h-4 sm:w-5 sm:h-5 rtl:scale-x-[-1]"
            stroke={2}
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[var(--color-text-primary)] text-[13px] sm:text-[14px] font-medium truncate">
          {name}
        </div>
        <div className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] font-normal">
          {type}
        </div>
      </div>
      <div
        className={`text-[13px] sm:text-[15px] font-medium whitespace-nowrap ${
          isIncoming
            ? "text-[var(--color-primary)]"
            : "text-[var(--color-text-primary)]"
        }`}
      >
        {isIncoming ? "+" : "-"}
        {amount}{" "}
        <span className="text-[10px] sm:text-[11px] opacity-80">EUR</span>
      </div>
    </div>
  );
}
