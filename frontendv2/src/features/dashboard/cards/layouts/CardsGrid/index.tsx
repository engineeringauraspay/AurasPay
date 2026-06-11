"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { PageHeader, PageTitle } from "@/components";
import { Button } from "@/components/ui/button";
import { useCardsState, useCardsStats } from "./hooks";
import { CardsStats, CardsList } from "./components";
import { CardDetails } from "../../components/CardDetails";

export function CardsGrid() {
  const t = useTranslations("Cards");

  const {
    cards,
    selectedCard,
    handleSelectCard,
    handleLockToggle,
    handleDeleteCard,
    handleAddCard,
  } = useCardsState();

  const stats = useCardsStats(cards, t);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        leftSection={
          <PageTitle title={t("myCards")} subtitle={t("myCardsDescription")} />
        }
        rightSection={
          <Button
            variant="default"
            size="default"
            onClick={handleAddCard}
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t("addNewCard")}
          </Button>
        }
      />

      {/* Stats Grid */}
      <CardsStats stats={stats} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Cards List (66%) */}
        <div className="lg:col-span-2 space-y-6">
          <CardsList
            cards={cards}
            selectedCardId={selectedCard?.id ?? ""}
            onSelectCard={handleSelectCard}
            onLockToggle={handleLockToggle}
            onDelete={handleDeleteCard}
          />
        </div>

        {/* Right Column - Card Details (33%) */}
        <div className="lg:col-span-1 space-y-6">
          {selectedCard && <CardDetails card={selectedCard} />}
        </div>
      </div>
    </div>
  );
}
