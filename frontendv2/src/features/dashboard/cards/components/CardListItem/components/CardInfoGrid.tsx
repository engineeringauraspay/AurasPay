"use client";

import { useTranslations } from "next-intl";
import type { Card } from "../../../shared";

interface CardInfoGridProps {
  card: Card;
}

/**
 * CardInfoGrid - Displays card information in a grid layout
 */
export function CardInfoGrid({ card }: CardInfoGridProps) {
  const t = useTranslations("Cards");

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      <div>
        <span className="text-[var(--color-text-muted)] text-[12px] sm:text-[13px] block mb-1">
          {t("balance")}
        </span>
        <span className="text-[var(--color-text-primary)] text-[14px] sm:text-[16px] font-normal">
          ${card.balance.toLocaleString()} EUR
        </span>
      </div>
      <div>
        <span className="text-[var(--color-text-muted)] text-[12px] sm:text-[13px] block mb-1">
          {t("cardNumber")}
        </span>
        <span className="text-[var(--color-text-secondary)] text-[12px] sm:text-[13px]">
          •••• {card.cardNumber.slice(-4)}
        </span>
      </div>
      <div>
        <span className="text-[var(--color-text-muted)] text-[12px] sm:text-[13px] block mb-1">
          {t("expires")}
        </span>
        <span className="text-[var(--color-text-secondary)] text-[12px] sm:text-[13px]">
          {card.expiryDate}
        </span>
      </div>
      <div>
        <span className="text-[var(--color-text-muted)] text-[12px] sm:text-[13px] block mb-1">
          {t("cardHolder")}
        </span>
        <span className="text-[var(--color-text-secondary)] text-[12px] sm:text-[13px] truncate">
          {card.cardHolder}
        </span>
      </div>
    </div>
  );
}
