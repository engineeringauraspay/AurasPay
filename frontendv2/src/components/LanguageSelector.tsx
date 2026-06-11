"use client";

import { useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { US, SA } from "country-flag-icons/react/3x2";
import { cn } from "@/lib/utils";

interface LanguageSelectorProps {
  variant?: "icon" | "list";
  className?: string;
}

const languageOptions = [
  {
    id: "en",
    label: "English",
    shortLabel: "US",
    Flag: US,
  },
  {
    id: "ar",
    label: "العربية",
    shortLabel: "SA",
    Flag: SA,
  },
];

/**
 * Language selector with country flags
 */
export function LanguageSelector({
  variant = "icon",
  className = "",
}: LanguageSelectorProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang =
    languageOptions.find((opt) => opt.id === locale) || languageOptions[0];
  const CurrentFlag = currentLang.Flag;

  const handleLocaleChange = (targetLocale: string) => {
    // Preserve query params when switching locales
    const params = searchParams.toString();
    const queryString = params ? `?${params}` : "";
    const newUrl = `/${targetLocale}${pathname}${queryString}`;
    window.location.href = newUrl;
  };

  if (variant === "list") {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <div className="flex flex-col gap-1">
          {languageOptions.map((option) => {
            const isActive = option.id === locale;
            const Flag = option.Flag;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleLocaleChange(option.id)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors border",
                  isActive
                    ? "border-[var(--color-primary)]/40 bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]"
                    : "border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
                )}
              >
                <Flag className="w-5 h-4 rounded-sm" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      {/* Trigger - Flag + ISO code */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] flex items-center gap-2 hover:bg-[var(--color-bg-hover)] transition-colors"
        aria-label="Select language"
      >
        <CurrentFlag className="w-5 h-4 rounded-sm" />
        <span className="text-[var(--color-text-primary)] text-xs font-medium">
          {currentLang.shortLabel}
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute top-full mt-2 start-0 z-50 min-w-[140px] bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl shadow-lg overflow-hidden">
            {languageOptions.map((option) => {
              const isActive = option.id === locale;
              const Flag = option.Flag;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    handleLocaleChange(option.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                    isActive
                      ? "text-[var(--color-text-primary)] bg-[var(--color-bg-hover)]"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
                  )}
                >
                  <Flag className="w-6 h-4 rounded-sm shadow-sm" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default LanguageSelector;
