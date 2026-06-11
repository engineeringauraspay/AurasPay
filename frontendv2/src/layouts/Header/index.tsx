"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { IconMenu2 } from "@tabler/icons-react";
import {
  LanguageSelector,
  ThemeToggle,
  HeaderActions,
  UserDropdown,
  NotificationsDropdown,
} from "./components";

interface HeaderProps {
  className?: string;
  onMobileMenuToggle?: () => void;
}

/**
 * Header component with language selector, theme toggle, notifications, and user dropdown
 */
export default function Header({
  className = "",
  onMobileMenuToggle,
}: HeaderProps) {
  const pathname = usePathname();
  const t = useTranslations();

  // Get dynamic page title based on current pathname
  const getPageTitle = () => {
    const cleanPath = pathname.replace(/^\/[a-z]{2}/, "") || "/dashboard";

    switch (cleanPath) {
      case "/dashboard":
        return t("Header.dashboard");
      case "/dashboard/analytics":
        return t("Header.analytics");
      case "/dashboard/payments":
        return t("Header.transactions");
      case "/dashboard/create-payment":
        return t("Header.cards");
      case "/dashboard/my-cards":
        return t("Header.cards");
      case "/dashboard/settings":
        return t("Header.settings");
      case "/admin":
        return "Admin Panel";
      default:
        return t("Header.dashboard");
    }
  };

  return (
    <div
      className={`header-bar fixed top-0 end-0 z-20 flex items-center justify-between px-3 sm:px-4 md:px-6 py-3 sm:py-3 md:py-4 border border-s-0 border-[var(--color-border-shell)] bg-[var(--color-sidebar-bg)] transition-all duration-300 ${className}`}
    >
      <style jsx>{`
        .header-bar {
          inset-inline-start: 0;
          inline-size: 100%;
          border-inline-start: 1px solid var(--color-border-shell);
        }

        @media (min-width: 1024px) {
          .header-bar {
            inset-inline-start: var(--sidebar-width, 120px);
            inline-size: calc(100% - var(--sidebar-width, 120px));
            border-inline-start: 0;
          }
        }
      `}</style>

      {/* Mobile Menu Button and Dashboard Title */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1">
        {/* Mobile Menu Button - Only visible on mobile */}
        <motion.button
          onClick={onMobileMenuToggle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={t("Header.menu")}
          className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center hover:bg-[var(--color-bg-hover)] transition-colors"
        >
          <IconMenu2
            className="w-5 h-5 text-[var(--color-text-primary)]"
            stroke={1.5}
          />
        </motion.button>

        {/* Dashboard Title */}
        <h1
          key={pathname}
          className="text-[var(--color-text-secondary)] text-[18px] sm:text-[22px] md:text-[27px] font-normal truncate"
        >
          {getPageTitle()}
        </h1>
      </div>

      {/* Header Actions */}
      <div className="flex justify-end items-center gap-0.5 sm:gap-1">
        {/* Language Selector - Hidden on small mobile */}
        <div className="hidden sm:block">
          <LanguageSelector />
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Divider - Hidden on small mobile */}
        <div className="border-l border-[var(--color-border-shell)] h-4 sm:h-6 mx-1.5 sm:mx-2 md:mx-3 hidden sm:block" />

        {/* Search and Refresh - Hidden on small mobile */}
        <div className="hidden sm:block">
          <HeaderActions />
        </div>

        {/* Notifications */}
        <NotificationsDropdown />

        {/* Divider */}
        <div className="border-l border-[var(--color-border-shell)] h-4 sm:h-6 mx-1.5 sm:mx-2 md:mx-4 me-1.5 sm:me-2 md:me-3" />

        {/* User Info Dropdown */}
        <UserDropdown />
      </div>
    </div>
  );
}
