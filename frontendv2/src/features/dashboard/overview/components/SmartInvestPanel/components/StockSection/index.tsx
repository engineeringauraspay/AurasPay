"use client";

import { CategoryTabs, StockList } from "./components";
import { type StockData } from "../../config/smartInvest.config";

interface TabConfig {
  id: string;
  label: string;
}

interface StockSectionProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: TabConfig[];
  liveByTab?: Record<string, StockData[]>;
  isLoading?: boolean;
}

export function StockSection({ activeTab, onTabChange, tabs, liveByTab, isLoading }: StockSectionProps) {
  return (
    <>
      <CategoryTabs activeTab={activeTab} onTabChange={onTabChange} tabs={tabs} />
      <StockList activeTab={activeTab} liveByTab={liveByTab} isLoading={isLoading} />
    </>
  );
}
