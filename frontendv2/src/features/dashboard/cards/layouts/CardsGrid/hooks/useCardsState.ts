"use client";

import { useState, useCallback, useEffect } from "react";
import { paymentsAPI } from "@/services/api";
import type { Card } from "../../../shared";

const GRADIENTS = [
  "linear-gradient(60deg, #151333 30%, var(--color-primary) 70%, var(--color-accent) 100%)",
  "linear-gradient(135deg, #151313 0%, #6a6a6a 30%, #0f0f0f 100%)",
  "linear-gradient(60deg, #1a1a2e 30%, #16213e 70%, #0f3460 100%)",
];

export function useCardsState() {
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    paymentsAPI
      .getPayments({ limit: 50 })
      .then((res) => {
        const payments: Card[] = (res.data.data?.payments ?? []).map(
          (
            p: {
              id: string;
              publicId?: string;
              status: string;
              amount: string;
              network?: string;
              createdAt: string;
              description?: string;
            },
            i: number
          ) => ({
            id: p.id,
            cardNumber: `LINK · ${(p.publicId || p.id).slice(0, 16).toUpperCase()}`,
            cardHolder: p.description || "Payment Link",
            expiryDate: new Date(p.createdAt).toLocaleDateString("en", {
              month: "2-digit",
              year: "2-digit",
            }),
            cardType: p.network?.toUpperCase() || "CRYPTO",
            gradient: GRADIENTS[i % GRADIENTS.length],
            balance: parseFloat(p.amount || "0"),
            isActive: p.status !== "EXPIRED" && p.status !== "FAILED",
            isLocked: p.status === "EXPIRED",
          })
        );
        setCards(payments);
        if (payments.length > 0) setSelectedCard(payments[0]);
      })
      .catch(() => setCards([]))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddCard = useCallback(() => {}, []);

  const handleLockToggle = useCallback((cardId: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, isLocked: !c.isLocked } : c))
    );
    setSelectedCard((prev) =>
      prev?.id === cardId ? { ...prev, isLocked: !prev.isLocked } : prev
    );
  }, []);

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      setCards((prev) => {
        const updated = prev.filter((c) => c.id !== cardId);
        if (selectedCard?.id === cardId && updated.length > 0) {
          setSelectedCard(updated[0]);
        }
        return updated;
      });
    },
    [selectedCard?.id]
  );

  const handleSelectCard = useCallback((card: Card) => {
    setSelectedCard(card);
  }, []);

  return {
    cards,
    selectedCard,
    isLoading,
    handleAddCard,
    handleLockToggle,
    handleDeleteCard,
    handleSelectCard,
  };
}
