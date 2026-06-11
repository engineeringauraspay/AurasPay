"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { IconChevronDown } from "@tabler/icons-react";

export interface WidgetHeaderAction {
  type: "link" | "dropdown";
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface WidgetCardProps {
  /** Widget title */
  title: string;
  /** Optional subtitle text */
  subtitle?: string;
  /** Header action configuration */
  action?: WidgetHeaderAction;
  /** Widget content */
  children: ReactNode;
  /** Additional class names */
  className?: string;
  /** Content wrapper class names */
  contentClassName?: string;
  /** Whether to use full height */
  fullHeight?: boolean;
}

/**
 * Shared widget card component for overview dashboard widgets
 * Provides consistent styling and header patterns across widgets
 */
export function WidgetCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  contentClassName = "",
  fullHeight = true,
}: WidgetCardProps) {
  return (
    <div
      className={`bg-[var(--color-bg-card)] rounded-[12px] sm:rounded-[20px] border border-[var(--color-border-primary)] ${
        fullHeight ? "h-full" : ""
      } ${className}`}
    >
      <div
        className={`px-4 sm:px-6 py-4 sm:py-5 ${
          fullHeight ? "h-full flex flex-col" : ""
        } ${contentClassName}`}
      >
        {/* Header */}
        <WidgetHeader title={title} subtitle={subtitle} action={action} />

        {/* Content */}
        {children}
      </div>
    </div>
  );
}

interface WidgetHeaderProps {
  title: string;
  subtitle?: string;
  action?: WidgetHeaderAction;
}

/**
 * Widget header with title and optional action
 */
export function WidgetHeader({ title, subtitle, action }: WidgetHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4 sm:mb-5">
      <div>
        <h3 className="text-[var(--color-text-primary)] text-[16px] sm:text-[18px] font-normal">
          {title}
        </h3>
        {subtitle && (
          <p className="text-[var(--color-text-muted)] text-[11px] sm:text-[13px] font-normal mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      {action && (
        <>
          {action.type === "link" ? (
            action.href ? (
              <Link
                href={action.href}
                className="text-[var(--color-primary)] text-[12px] sm:text-[13px] font-normal hover:opacity-80 transition-opacity"
              >
                {action.label}
              </Link>
            ) : (
              <span
                className="text-[var(--color-primary)] text-[12px] sm:text-[13px] font-normal cursor-pointer hover:opacity-80 transition-opacity"
                onClick={action.onClick}
              >
                {action.label}
              </span>
            )
          ) : (
            <button
              className="flex items-center gap-1 sm:gap-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
              onClick={action.onClick}
            >
              <span className="text-[11px] sm:text-[13px] font-normal">
                {action.label}
              </span>
              <IconChevronDown size={12} stroke={2} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default WidgetCard;
