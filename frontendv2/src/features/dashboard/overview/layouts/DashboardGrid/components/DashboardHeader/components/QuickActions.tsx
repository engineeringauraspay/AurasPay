"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function QuickActions() {
  const t = useTranslations();

  return (
    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
      {/* Create Payment Link Button */}
      <Link href="/dashboard/create-payment">
        <Button
          variant="default"
          size="default"
          className={cn(
            "bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white",
            "transition-colors duration-200",
            "border-0 font-medium px-3 sm:px-4 md:px-6 py-2 text-xs sm:text-sm md:text-base w-full sm:w-auto",
            "shadow-none"
          )}
        >
          <Plus className="h-3 w-3 sm:h-4 sm:w-4 me-1.5" />
          Create Payment Link
        </Button>
      </Link>
    </div>
  );
}
