"use client";

import {
  MoreHorizontal,
  Lock,
  Unlock,
  Settings,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { CreditCard } from "@/components";
import { Button } from "@/components/ui/button";
import Dropdown from "@/components/dropdown";
import type { Card } from "../../shared";
import { MOCK_CARD_ACTIONS } from "./config/cardActions.config";
import { CardStatusBadge, CardInfoGrid } from "./components";

interface CardListItemProps {
  card: Card;
  isSelected: boolean;
  onSelect: (card: Card) => void;
  onLockToggle: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

const ACTION_ICONS = {
  lock: Lock,
  unlock: Unlock,
  settings: Settings,
  report: AlertTriangle,
  delete: Trash2,
};

/**
 * CardListItem - Displays a card item in the cards list
 */
export default function CardListItem({
  card,
  isSelected,
  onSelect,
  onLockToggle,
  onDelete,
}: CardListItemProps) {
  const t = useTranslations("Cards");

  // Map API data to dropdown items with handlers
  const cardActions = MOCK_CARD_ACTIONS.map((action) => {
    const isLockAction =
      action.actionType === "lock" || action.actionType === "unlock";
    const actionType = isLockAction
      ? card.isLocked
        ? "unlock"
        : "lock"
      : action.actionType;

    const Icon = ACTION_ICONS[actionType];

    const labelMap: Record<string, string> = {
      lock: t("lockCard"),
      unlock: t("unlockCard"),
      settings: t("cardSettings"),
      report: t("reportIssue"),
      delete: t("deleteCard"),
    };

    const onClickMap: Record<string, () => void> = {
      lock: () => onLockToggle(card.id),
      unlock: () => onLockToggle(card.id),
      settings: () => console.log("Card settings for", card.id),
      report: () => console.log("Report issue for", card.id),
      delete: () => onDelete(card.id),
    };

    return {
      id: action.id,
      label: labelMap[actionType],
      icon: <Icon className="w-4 h-4" />,
      onClick: onClickMap[actionType],
      variant: action.variant,
    };
  });

  return (
    <div
      className={`bg-[var(--color-bg-secondary)] rounded-[20px] border-[0.5px] p-4 sm:p-6 cursor-pointer transition-all hover:bg-[var(--color-bg-secondary)]/40 ${
        isSelected
          ? "border-[var(--color-primary)]/50 "
          : "border-transparent dark:border-[var(--color-border-primary)]"
      }`}
      onClick={() => onSelect(card)}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6">
        <div className="w-full lg:w-auto flex justify-center lg:justify-start">
          <CreditCard
            cardNumber={card.cardNumber}
            cardHolder={card.cardHolder}
            expiryDate={card.expiryDate}
            gradient={card.gradient}
            id={card.cardType}
          />
        </div>

        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h3 className="text-[var(--color-text-primary)] text-[16px] sm:text-[18px] font-normal">
                {card.cardType}
              </h3>
              <CardStatusBadge card={card} />
            </div>
            <div className="flex items-center gap-2">
              <Dropdown
                trigger={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => e.stopPropagation()}
                    className="opacity-60 hover:opacity-100"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                }
                items={cardActions}
                placement="bottom-right"
              />
            </div>
          </div>

          <CardInfoGrid card={card} />
        </div>
      </div>
    </div>
  );
}

export { CardListItem };
