"use client";

import { Shield, CreditCard, Download, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/**
 * CardQuickActions - Quick action buttons section
 */
export function CardQuickActions() {
  const t = useTranslations("Cards");

  return (
    <div className="mt-6 pt-6 border-t border-[var(--color-border-primary)]/30">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-4 h-4 text-[var(--color-text-muted)]" />
        <h4 className="text-[var(--color-text-secondary)] text-[14px] sm:text-[16px] font-normal">
          {t("quickActions")}
        </h4>
      </div>
      <div className="space-y-3">
        <Button
          variant="outline"
          size="sm"
          className="w-full flex items-center justify-center gap-2"
        >
          <Shield className="w-4 h-4" />
          <span className="text-[13px] sm:text-[14px]">
            {t("setAsDefault")}
          </span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-full flex items-center justify-center gap-2"
        >
          <CreditCard className="w-4 h-4" />
          <span className="text-[13px] sm:text-[14px]">
            {t("updateBillingAddress")}
          </span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-full flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span className="text-[13px] sm:text-[14px]">
            {t("requestNewCard")}
          </span>
        </Button>
      </div>
    </div>
  );
}
