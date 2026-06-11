"use client";

import { AnimatePresence } from "framer-motion";
import { useLocale } from "next-intl";
import { CreditCard } from "@/components";
import { useCardSwap, useCardPositions } from "./hooks";
import { CardData } from "./config/cardStack.config";

interface CardStackProps {
  cards: CardData[];
}

/**
 * CardStack - Animated stack of credit cards with swap functionality
 * Supports unlimited number of cards with proper stacking animation
 */
export default function CardStack({ cards }: CardStackProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const totalCards = cards.length;

  const { activeCardIndex, isAnimating, handleCardSwap } =
    useCardSwap(totalCards);
  const { getCardPosition, cardVariants } = useCardPositions(isRtl, totalCards);

  // Calculate stack order - cards are ordered based on their distance from activeCardIndex
  const getStackIndex = (cardIndex: number): number => {
    const diff = cardIndex - activeCardIndex;
    if (diff >= 0) return diff;
    return totalCards + diff;
  };

  // Sort cards by stack index (front to back) for proper rendering order
  const sortedCards = [...cards]
    .map((card, index) => ({ card, originalIndex: index }))
    .sort(
      (a, b) => getStackIndex(b.originalIndex) - getStackIndex(a.originalIndex)
    );

  return (
    <div
      className="relative w-full max-w-[320px] h-[200px] mx-auto lg:mx-0"
      style={{
        perspective: "1000px",
        transformStyle: "preserve-3d",
        willChange: "transform",
        transform: "translate3d(0, 0, 0)",
      }}
    >
      <AnimatePresence mode="sync">
        {sortedCards.map(({ card, originalIndex }) => {
          const stackIndex = getStackIndex(originalIndex);
          const isFront = stackIndex === 0;
          const isBack = stackIndex === 1;
          const position = getCardPosition(stackIndex);

          // Only render front and back cards (same as original 2-card behavior)
          if (!isFront && !isBack) return null;

          return (
            <CreditCard
              key={card.id}
              {...card}
              animated
              isFront={isFront}
              isAnimating={isAnimating}
              cardVariants={cardVariants}
              cardPosition={position}
              isRtl={isRtl}
              onSwap={handleCardSwap}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
