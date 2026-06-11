"use client";

import { ReactNode } from "react";
import { GripVertical } from "lucide-react";

interface StatCardContentProps {
  title: string;
  value: string | number;
  change?: number;
  isPositive?: boolean;
  icon?: ReactNode;
  showChange?: boolean;
  isDraggable?: boolean;
}

/**
 * StatCardContent - Inner content of a stat card
 * Separated for reuse in both regular and overlay versions
 */
export function StatCardContent({
  title,
  value,
  change,
  isPositive = true,
  icon,
  showChange = true,
  isDraggable = true,
}: StatCardContentProps) {
  return (
    <div className="relative h-full flex flex-col">
      {/* Header with icon, title, and drag handle */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Icon in rounded box */}
          {icon && (
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]">
              <div className="[&>svg]:w-4 [&>svg]:h-4">{icon}</div>
            </div>
          )}
          <h3 className="text-[var(--color-text-muted)] text-[13px] font-medium leading-tight">
            {title}
          </h3>
        </div>

        {/* Drag handle */}
        {isDraggable && (
          <div className="text-[var(--color-text-muted)]/50">
            <GripVertical className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Value */}
      <div className="flex-1 flex items-end justify-between">
        <span className="text-[var(--color-text-primary)] text-[22px] lg:text-[26px] font-semibold leading-tight">
          {value}
        </span>

        {/* Change indicator */}
        {showChange && change !== undefined && (
          <span
            className={`text-[12px] font-medium ${
              isPositive ? "text-green-400" : "text-red-400"
            }`}
          >
            {isPositive ? "+" : ""}
            {change}%
          </span>
        )}
      </div>

      {/* Large decorative icon in bottom right */}
      {icon && (
        <div className="absolute bottom-0 right-0 text-[var(--color-text-muted)] opacity-5 dark:opacity-10 pointer-events-none">
          <div className="[&>svg]:w-16 [&>svg]:h-16">{icon}</div>
        </div>
      )}
    </div>
  );
}
