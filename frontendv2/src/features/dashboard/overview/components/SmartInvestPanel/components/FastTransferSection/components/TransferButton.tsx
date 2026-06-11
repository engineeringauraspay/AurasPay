"use client";

import { Button } from "@/components/ui/button";

interface TransferButtonProps {
  t: (key: string) => string;
}

/**
 * Transfer action button
 */
export function TransferButton({ t }: TransferButtonProps) {
  return (
    <div style={{ marginBlockStart: "8px" }}>
      <Button
        variant="default"
        size="default"
        className="w-full rounded-lg text-xs sm:text-sm"
      >
        <span className="text-white text-[13px] sm:text-[14px] font-medium">
          {t("Dashboard.transfer") || "Transfer"}
        </span>
      </Button>
    </div>
  );
}
