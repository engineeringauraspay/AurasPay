"use client";

import { DraggableStatsGrid, type StatData } from "@/components";

interface TransactionsStatsProps {
  stats: StatData[];
}

/**
 * TransactionsStats - Displays transaction statistics grid
 */
export function TransactionsStats({ stats }: TransactionsStatsProps) {
  return (
    <DraggableStatsGrid
      storageKey="transactions-stats"
      stats={stats}
      isDraggable={true}
      gridClassName="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    />
  );
}
