"use client";

import { useTranslations } from "next-intl";
import type { Card } from "../../../shared";

interface CardBalanceHighlightProps {
  balance: number;
}

/**
 * CardBalanceHighlight - Displays the current balance in a highlighted box
 */
export function CardBalanceHighlight({ balance }: CardBalanceHighlightProps) {
  const t = useTranslations("Cards");

  return (
    <div className="bg-[var(--color-bg-tertiary)]/30 rounded-[16px] p-4 mb-6 border border-[var(--color-border-primary)]">
      <p className="text-[var(--color-text-muted)] text-[12px] sm:text-[13px] mb-1">
        {t("currentBalance")}
      </p>
      <p className="text-[var(--color-text-primary)] text-[20px] sm:text-[24px] font-normal">
        ${balance.toLocaleString()} EUR
      </p>
    </div>
  );
}
