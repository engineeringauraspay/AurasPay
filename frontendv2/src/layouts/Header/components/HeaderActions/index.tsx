"use client";

import { IconRefresh } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { IconButton } from "@/components/ui";

interface HeaderActionsProps {
  className?: string;
}

export function HeaderActions({ className = "" }: HeaderActionsProps) {
  const t = useTranslations("Header");

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      <IconButton
        aria-label={t("refresh")}
        onClick={() => window.location.reload()}
        icon={
          <IconRefresh
            className="w-5 h-5 text-[var(--color-text-primary)]"
            stroke={1.5}
          />
        }
      />
    </div>
  );
}

export default HeaderActions;
