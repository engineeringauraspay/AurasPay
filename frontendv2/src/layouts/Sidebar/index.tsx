"use client";

import { useMemo } from "react";
import { SidebarProps } from "./types";
import { useSidebarState } from "./hooks";
import { SidebarToggle, SidebarLogo, SidebarNavigation } from "./components";

const Sidebar = ({
  className = "",
  isMobileMenuOpen = false,
  onMobileMenuClose,
}: SidebarProps) => {
  const { collapsed, toggleCollapsed, locale, isRTL, pathname } =
    useSidebarState({
      onMobileMenuClose,
    });

  // Memoized class names
  const sidebarTranslateClass = isMobileMenuOpen
    ? "translate-x-0 lg:translate-x-0"
    : `${isRTL ? "translate-x-full" : "-translate-x-full"} lg:translate-x-0`;

  const sidebarClasses = useMemo(
    () =>
      `
    fixed start-0 top-0 z-30 h-screen
    bg-[var(--color-sidebar-bg)]/80
    transition-all duration-300 ease-in-out border border-[var(--color-border-shell)]
    ${
      collapsed
        ? "w-[60px] sm:w-[68px] lg:w-16"
        : "w-[80px] sm:w-[96px] lg:w-[104px]"
    }
    ${sidebarTranslateClass}
    lg:block
    ${className}
  `.trim(),
    [collapsed, className, sidebarTranslateClass]
  );

  return (
    <div className={sidebarClasses}>
      {/* Toggle button - hidden on mobile */}
      <div className="hidden lg:block">
        <SidebarToggle collapsed={collapsed} onToggle={toggleCollapsed} />
      </div>

      {/* Main flex container with justify-between to push settings to bottom */}
      <div className="flex flex-col justify-between h-full py-5 sm:py-6">
        {/* Top section: Logo + Navigation */}
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <SidebarLogo collapsed={collapsed} />
          </div>

          {/* Navigation */}
          <SidebarNavigation
            collapsed={collapsed}
            pathname={pathname}
            locale={locale}
            isRTL={isRTL}
          />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

// Re-exports for external use
export { Sidebar };
export * from "./types";
export * from "./config";
export * from "./hooks";
export * from "./components";
