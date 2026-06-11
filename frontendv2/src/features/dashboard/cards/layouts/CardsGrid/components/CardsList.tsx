"use client";

import { CardListItem } from "../../../components/CardListItem";
import type { Card } from "../../../shared";

interface CardsListProps {
  cards: Card[];
  selectedCardId: string;
  onSelectCard: (card: Card) => void;
  onLockToggle: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

/**
 * CardsList - List of card items
 */
export function CardsList({
  cards,
  selectedCardId,
  onSelectCard,
  onLockToggle,
  onDelete,
}: CardsListProps) {
  return (
    <div className="space-y-4">
      {cards.map((card) => (
        <CardListItem
          key={card.id}
          card={card}
          isSelected={selectedCardId === card.id}
          onSelect={onSelectCard}
          onLockToggle={onLockToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
