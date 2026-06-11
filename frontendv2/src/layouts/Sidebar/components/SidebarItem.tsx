"use client";

import { memo } from "react";
import { SidebarItemProps } from "../types";
import Tooltip from "@/components/tooltip-bridge";
import { Link } from "@/i18n/navigation";

const SidebarItem = memo<SidebarItemProps>(function SidebarItem({
  icon,
  label,
  href,
  isActive = false,
  badge,
  tooltip,
  collapsed = false,
  tooltipPosition = "right",
}) {
  const renderBadge = () => {
    if (!badge || badge <= 0) return null;

    return (
      <div className="absolute -top-1 -end-1 bg-[var(--color-error)] text-[var(--color-text-primary)] text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
        {badge > 99 ? "99+" : badge}
      </div>
    );
  };

  const renderActiveIndicator = () => {
    if (!isActive) return null;

    return (
      <div className="absolute start-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-[var(--color-primary)] rounded-e-full" />
    );
  };

  const getIconContainerClasses = () => {
    const baseClasses = `
      relative flex items-center justify-center
      transition-all duration-300 ease-in-out
      ${
        collapsed
          ? "w-9 h-9 sm:w-10 sm:h-10 rounded-lg"
          : "w-10 h-10 sm:w-12 sm:h-12 rounded-xl"
      }
      group-hover:shadow-[var(--color-shadow-primary)]
    `;

    const stateClasses = isActive
      ? "text-[var(--color-primary)] bg-[var(--color-sidebar-active-bg)] border border-[var(--color-sidebar-active-border)]"
      : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] bg-[var(--color-sidebar-bg)]/80  hover:bg-[var(--color-bg-hover)]";

    return `${baseClasses} ${stateClasses}`;
  };

  const getLabelClasses = () => {
    const baseClasses = `
      text-[11px] sm:text-xs font-medium leading-tight transition-all duration-300 ease-in-out
      block text-center max-w-[72px]
      ${
        collapsed
          ? "opacity-0 transform scale-90 translate-y-1"
          : "opacity-100 transform scale-100 translate-y-0"
      }
    `;

    const stateClasses = isActive
      ? "text-[var(--color-primary)]"
      : "text-[var(--color-text-muted)] group-hover:text-[var(--color-text-primary)]";

    return `${baseClasses} ${stateClasses}`;
  };

  const content = (
    <Link
      href={href}
      className={`
        relative flex flex-col items-center
        transition-all duration-300 ease-in-out group
        ${collapsed ? "px-2 gap-0" : "px-0 gap-2"}
        py-2 sm:py-2.5
      `}
      aria-label={tooltip || label}
      aria-current={isActive ? "page" : undefined}
    >
      {/* Icon Container */}
      <div className={getIconContainerClasses()}>
        <div
          className={`
            transition-all duration-300 ease-in-out
            ${
              collapsed
                ? "w-3.5 h-3.5 sm:w-4 sm:h-4 scale-90"
                : "w-4.5 h-4.5 sm:w-5 sm:h-5 scale-100"
            }
          `}
        >
          {icon}
        </div>

        {renderBadge()}
        {renderActiveIndicator()}
      </div>

      {/* Label */}
      <div
        className={`
          overflow-hidden transition-all duration-300 ease-in-out
          ${collapsed ? "h-0 mt-0 opacity-0" : "min-h-[14px] mt-1 opacity-100"}
        `}
      >
        <span className={getLabelClasses()}>{label}</span>
      </div>
    </Link>
  );

  return collapsed && tooltip ? (
    <Tooltip content={tooltip} position={tooltipPosition}>
      {content}
    </Tooltip>
  ) : (
    content
  );
});

export default SidebarItem;
