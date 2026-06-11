"use client";

import { AnimatePresence, motion } from "framer-motion";
import { StockItem } from "./StockItem";
import { stocksByCategory, type StockData } from "../../../config/smartInvest.config";

interface StockListProps {
  activeTab?: string;
  stocks?: StockData[];
  liveByTab?: Record<string, StockData[]>;
  isLoading?: boolean;
}

export function StockList({ activeTab = "All", stocks, liveByTab, isLoading }: StockListProps) {
  const displayStocks =
    stocks ??
    liveByTab?.[activeTab] ??
    stocksByCategory[activeTab] ??
    stocksByCategory.All;

  return (
    <div className="mt-3 mb-4 sm:mb-6 relative min-h-[180px] overflow-hidden">
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-lg border border-[var(--color-border-primary)] p-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-24 rounded bg-[var(--color-bg-secondary)]" />
                  <div className="h-3 w-10 rounded bg-[var(--color-bg-secondary)]" />
                </div>
                <div className="space-y-1.5 text-right">
                  <div className="h-3.5 w-16 rounded bg-[var(--color-bg-secondary)]" />
                  <div className="h-3 w-10 rounded bg-[var(--color-bg-secondary)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {displayStocks.map((stock, index) => (
              <StockItem key={`${activeTab}-${index}`} {...stock} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
