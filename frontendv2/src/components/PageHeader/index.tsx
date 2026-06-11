"use client";

import { ReactNode } from "react";

interface PageHeaderProps {
  /** Left section - typically contains title/greeting */
  leftSection: ReactNode;
  /** Right section - typically contains actions/buttons */
  rightSection?: ReactNode;
  /** Additional className for the container */
  className?: string;
}

/**
 * PageHeader - Reusable page header component
 * Provides a flexible layout with left and right sections
 */
export function PageHeader({
  leftSection,
  rightSection,
  className = "",
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 md:mb-8 gap-3 sm:gap-4 ${className}`}
    >
      {leftSection}
      {rightSection && (
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {rightSection}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
