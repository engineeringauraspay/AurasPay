"use client";

import WalletContent from "@/features/dashboard/settings/components/WalletContent";
import { PageHeader, PageTitle } from "@/components";

export default function MyWalletsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        leftSection={
          <PageTitle
            title="My Wallets"
            subtitle="Manage your cryptocurrency wallet addresses"
          />
        }
      />
      <div className="bg-[var(--color-bg-card)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
        <WalletContent />
      </div>
    </div>
  );
}
