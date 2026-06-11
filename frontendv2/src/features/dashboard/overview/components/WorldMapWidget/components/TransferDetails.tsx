"use client";

import { IconWorld, IconX, IconGlobe } from "@tabler/icons-react";
import { type TransferUser } from "../config/worldMap.config";

interface TransferDetailsProps {
  transfer: TransferUser | null;
  onClose: () => void;
}

export function TransferDetails({ transfer, onClose }: TransferDetailsProps) {
  if (!transfer) return null;

  return (
    <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 right-2 sm:right-4 bg-[var(--color-bg-primary)]/95 backdrop-blur-lg border border-[var(--color-border-primary)] rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-2xl">
      <button
        onClick={onClose}
        className="absolute top-2 right-2 p-1 rounded-full hover:bg-[var(--color-bg-hover)] transition-colors"
        aria-label="Close"
      >
        <IconX size={16} className="text-[var(--color-text-muted)]" stroke={2} />
      </button>
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Region icon */}
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-purple-500/30 to-cyan-500/30 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
          <IconGlobe size={22} className="text-purple-400" stroke={1.5} />
        </div>

        {/* Region details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
            <h4 className="font-semibold text-[var(--color-text-primary)] text-sm sm:text-base truncate">
              {transfer.name}
            </h4>
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium bg-green-500/20 text-green-400">
              Active
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-[var(--color-text-muted)]">
            <span className="flex items-center gap-0.5 sm:gap-1">
              <IconWorld size={12} stroke={1.5} />
              {transfer.country}
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Primary: {transfer.currency}</span>
          </div>
        </div>

        {/* Volume */}
        <div className="text-right flex-shrink-0">
          <div className="text-base sm:text-xl font-bold mb-0.5 sm:mb-1 text-green-400">
            ${transfer.amount.toLocaleString()}
          </div>
          <div className="text-xs sm:text-sm text-[var(--color-text-muted)] uppercase tracking-wide">
            volume
          </div>
        </div>
      </div>
    </div>
  );
}
