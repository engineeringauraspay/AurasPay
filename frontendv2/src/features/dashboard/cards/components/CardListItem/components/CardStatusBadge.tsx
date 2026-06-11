"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { Card } from "../../../shared";

interface CardStatusBadgeProps {
  card: Card;
}

/**
 * CardStatusBadge - Displays the status badge for a card
 */
export function CardStatusBadge({ card }: CardStatusBadgeProps) {
  const t = useTranslations("Cards");

  if (!card.isActive) {
    return (
      <Badge variant="error" size="sm">
        {t("inactive")}
      </Badge>
    );
  }
  if (card.isLocked) {
    return (
      <Badge variant="warning" size="sm">
        {t("locked")}
      </Badge>
    );
  }
  return (
    <Badge variant="success" size="sm">
      {t("active")}
    </Badge>
  );
}
