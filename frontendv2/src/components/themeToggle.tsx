"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/providers/ThemeContext";
import IconButton from "@/components/iconButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations, useLocale } from "next-intl";

/**
 * Theme toggle component with support for light, dark, and system themes
 * Provides a dropdown menu with all theme options
 */
export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const t = useTranslations("Header");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const themeOptions = [
    {
      id: "light",
      label: t("themeLight") || "Light",
      icon: <Sun className="w-4.5 h-4.5" />,
      onClick: () => setTheme("light"),
    },
    {
      id: "dark",
      label: t("themeDark") || "Dark",
      icon: <Moon className="w-4.5 h-4.5" />,
      onClick: () => setTheme("dark"),
    },
    {
      id: "system",
      label: t("themeSystem") || "System",
      icon: <Monitor className="w-4.5 h-4.5" />,
      onClick: () => setTheme("system"),
    },
  ];

  // Get current theme icon - shows what you'll switch TO
  const getCurrentIcon = () => {
    if (theme === "system") {
      return <Monitor className="w-4.5 h-4.5" />;
    }
    // Show Sun icon when in dark mode (to switch to light)
    // Show Moon icon when in light mode (to switch to dark)
    return resolvedTheme === "dark" ? (
      <Sun className="w-4.5 h-4.5" />
    ) : (
      <Moon className="w-4.5 h-4.5" />
    );
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label={t("themeToggle") || "Toggle theme"}>
          {getCurrentIcon()}
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRtl ? "start" : "end"}>
        {themeOptions.map((option) => (
          <DropdownMenuItem
            key={option.id}
            onClick={option.onClick}
            className={`flex items-center gap-2 ${
              theme === option.id ? "bg-[var(--color-bg-hover)]" : ""
            }`}
          >
            {option.icon}
            <span>{option.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
