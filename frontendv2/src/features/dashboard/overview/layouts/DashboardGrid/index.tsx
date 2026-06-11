"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import DashboardHeader from "./components/DashboardHeader";
import WidgetGrid from "./components/WidgetGrid";
import { DashboardDataProvider } from "../../context/DashboardDataContext";

function WalletAlert() {
  const { user } = useSelector((state: RootState) => state.auth);
  if (user?.walletAddress) return null;
  return (
    <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
        <div className="flex-1">
          <h3 className="text-sm font-medium text-amber-400">Wallet Not Configured</h3>
          <p className="text-sm text-amber-300/80 mt-1">
            You haven&apos;t set up a receiving wallet yet. Add one to start accepting crypto payments.
          </p>
          <Link
            href="/dashboard/settings?tab=Wallet"
            className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
          >
            Set up wallet <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function DashboardGrid() {
  return (
    <DashboardDataProvider>
      <div className="relative space-y-4">
        <DashboardHeader />
        <WalletAlert />
        <WidgetGrid />
      </div>
    </DashboardDataProvider>
  );
}
