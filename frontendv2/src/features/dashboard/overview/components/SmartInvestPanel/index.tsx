"use client";

import { useState } from "react";
import Link from "next/link";
import { WidgetCard } from "../../shared";
import { StockSection } from "./components/StockSection";
import { useCryptoMarket } from "./hooks/useCryptoMarket";
import { Link2, BarChart2, Code2 } from "lucide-react";

const TABS = [
  { id: "All",         label: "All" },
  { id: "Layer 1",     label: "Layer 1" },
  { id: "Stablecoins", label: "Stables" },
];

export default function SmartInvestPanel() {
  const [activeTab, setActiveTab] = useState("All");
  const { byTab, isLoading } = useCryptoMarket();

  return (
    <WidgetCard
      title="Crypto Market"
      className="overflow-hidden"
      contentClassName="overflow-y-auto"
    >
      <StockSection
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabs={TABS}
        liveByTab={isLoading ? undefined : byTab}
        isLoading={isLoading}
      />

      {/* Quick Actions */}
      <div className="hidden sm:block mt-1">
        <p className="text-[11px] text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
          Quick Actions
        </p>
        <div className="grid grid-cols-3 gap-2">
          <Link
            href="/dashboard/create-payment"
            className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] hover:border-[var(--color-primary)] transition-colors group"
          >
            <Link2 className="w-4 h-4 text-[var(--color-primary)] group-hover:scale-110 transition-transform" />
            <span className="text-[10px] text-[var(--color-text-secondary)] text-center leading-tight">Create Link</span>
          </Link>
          <Link
            href="/dashboard/payments"
            className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] hover:border-[var(--color-primary)] transition-colors group"
          >
            <BarChart2 className="w-4 h-4 text-[var(--color-primary)] group-hover:scale-110 transition-transform" />
            <span className="text-[10px] text-[var(--color-text-secondary)] text-center leading-tight">Payments</span>
          </Link>
          <Link
            href="/dashboard/api-docs"
            className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] hover:border-[var(--color-primary)] transition-colors group"
          >
            <Code2 className="w-4 h-4 text-[var(--color-primary)] group-hover:scale-110 transition-transform" />
            <span className="text-[10px] text-[var(--color-text-secondary)] text-center leading-tight">API Docs</span>
          </Link>
        </div>
      </div>
    </WidgetCard>
  );
}
