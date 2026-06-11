"use client";

import { DraggableStatsGrid, type StatData } from "@/components";

interface CardsStatsProps {
  stats: StatData[];
}

/**
 * CardsStats - Displays card statistics grid
 */
export function CardsStats({ stats }: CardsStatsProps) {
  return (
    <DraggableStatsGrid
      storageKey="my-cards-stats"
      stats={stats}
      isDraggable={true}
      gridClassName="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6"
    />
  );
}
