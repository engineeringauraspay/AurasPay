"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "./button";

/**
 * Hook to get responsive visible page count
 */
function useResponsivePageCount(
  desktopCount: number,
  mobileCount: number = 3
): number {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile ? mobileCount : desktopCount;
}

/* -------------------------------------------------------------------------------------------------
 * Pagination Types
 * -----------------------------------------------------------------------------------------------*/

export interface PaginationInfo {
  /** Current page index (0-based) */
  pageIndex: number;
  /** Number of items per page */
  pageSize: number;
  /** Total number of items */
  totalItems: number;
}

export interface PaginationProps {
  /** Current pagination state */
  pagination: PaginationInfo;
  /** Callback when page changes */
  onPageChange: (pageIndex: number) => void;
  /** Callback when page size changes */
  onPageSizeChange?: (pageSize: number) => void;
  /** Available page sizes */
  pageSizes?: number[];
  /** Label for "Showing" text */
  showingLabel?: string;
  /** Label for "to" text */
  toLabel?: string;
  /** Label for "of" text */
  ofLabel?: string;
  /** Label for items (e.g., "items", "transactions") */
  itemsLabel?: string;
  /** Label for previous button */
  previousLabel?: string;
  /** Label for next button */
  nextLabel?: string;
  /** Additional class name */
  className?: string;
  /** Show items count info */
  showItemsInfo?: boolean;
  /** Show page numbers */
  showPageNumbers?: boolean;
  /** Number of visible page numbers */
  visiblePageCount?: number;
}

/* -------------------------------------------------------------------------------------------------
 * Pagination Helper Functions
 * -----------------------------------------------------------------------------------------------*/

/**
 * Calculate the total number of pages
 */
export function getTotalPages(totalItems: number, pageSize: number): number {
  return Math.ceil(totalItems / pageSize);
}

/**
 * Check if there's a previous page
 */
export function canGoPrevious(pageIndex: number): boolean {
  return pageIndex > 0;
}

/**
 * Check if there's a next page
 */
export function canGoNext(
  pageIndex: number,
  totalItems: number,
  pageSize: number
): boolean {
  return pageIndex < getTotalPages(totalItems, pageSize) - 1;
}

/**
 * Get the range of items being shown
 */
export function getItemsRange(
  pageIndex: number,
  pageSize: number,
  totalItems: number
): { from: number; to: number } {
  const from = pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalItems);
  return { from, to };
}

/**
 * Generate array of page numbers to display
 */
export function getPageNumbers(
  currentPage: number,
  totalPages: number,
  visibleCount: number = 5
): (number | "ellipsis")[] {
  if (totalPages <= visibleCount) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  const pages: (number | "ellipsis")[] = [];
  const halfVisible = Math.floor(visibleCount / 2);

  let start = Math.max(0, currentPage - halfVisible);
  let end = Math.min(totalPages - 1, currentPage + halfVisible);

  // Adjust if we're near the beginning
  if (currentPage < halfVisible) {
    end = Math.min(visibleCount - 1, totalPages - 1);
  }

  // Adjust if we're near the end
  if (currentPage > totalPages - halfVisible - 1) {
    start = Math.max(0, totalPages - visibleCount);
  }

  // Add first page and ellipsis if needed
  if (start > 0) {
    pages.push(0);
    if (start > 1) {
      pages.push("ellipsis");
    }
  }

  // Add visible pages
  for (let i = start; i <= end; i++) {
    if (!pages.includes(i)) {
      pages.push(i);
    }
  }

  // Add ellipsis and last page if needed
  if (end < totalPages - 1) {
    if (end < totalPages - 2) {
      pages.push("ellipsis");
    }
    if (!pages.includes(totalPages - 1)) {
      pages.push(totalPages - 1);
    }
  }

  return pages;
}

/* -------------------------------------------------------------------------------------------------
 * Pagination Component
 * -----------------------------------------------------------------------------------------------*/

/**
 * Pagination - A reusable pagination component
 *
 * Features:
 * - Previous/Next navigation
 * - Items count display
 * - Optional page numbers
 * - Customizable labels for i18n
 * - Responsive design
 */
export function Pagination({
  pagination,
  onPageChange,
  showingLabel = "Showing",
  toLabel = "to",
  ofLabel = "of",
  itemsLabel = "items",
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
  showItemsInfo = true,
  showPageNumbers = false,
  visiblePageCount = 5,
}: PaginationProps) {
  const { pageIndex, pageSize, totalItems } = pagination;
  const totalPages = getTotalPages(totalItems, pageSize);
  const { from, to } = getItemsRange(pageIndex, pageSize, totalItems);

  // Use responsive page count - 3 on mobile, visiblePageCount on desktop
  const responsivePageCount = useResponsivePageCount(visiblePageCount, 3);
  const hasPrevious = canGoPrevious(pageIndex);
  const hasNext = canGoNext(pageIndex, totalItems, pageSize);

  const handlePrevious = () => {
    if (hasPrevious) {
      onPageChange(pageIndex - 1);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      onPageChange(pageIndex + 1);
    }
  };

  const pageNumbers = showPageNumbers
    ? getPageNumbers(pageIndex, totalPages, responsivePageCount)
    : [];

  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row items-center justify-between space-y-2 lg:space-y-0 lg:space-x-2 py-2 lg:py-4",
        className
      )}
    >
      {/* Items info */}
      {showItemsInfo && (
        <div className="text-sm text-[var(--color-text-muted)] text-center lg:text-left">
          {showingLabel} {from} {toLabel} {to} {ofLabel} {totalItems}{" "}
          {itemsLabel}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center space-x-1 sm:space-x-2">
        {/* Previous Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={!hasPrevious}
          className="flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden lg:inline">{previousLabel}</span>
        </Button>

        {/* Page Numbers (optional) */}
        {showPageNumbers && pageNumbers.length > 0 && (
          <div className="flex items-center space-x-1">
            {pageNumbers.map((page, index) =>
              page === "ellipsis" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="flex h-8 w-8 items-center justify-center"
                >
                  <MoreHorizontal className="h-4 w-4 text-[var(--color-text-muted)]" />
                </span>
              ) : (
                <Button
                  key={page}
                  variant={page === pageIndex ? "default" : "outline"}
                  size="sm"
                  onClick={() => onPageChange(page)}
                  className="h-8 w-8 p-0"
                >
                  {page + 1}
                </Button>
              )
            )}
          </div>
        )}

        {/* Next Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={!hasNext}
          className="flex items-center gap-1"
        >
          <span className="hidden lg:inline">{nextLabel}</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Simple Pagination (minimal version)
 * -----------------------------------------------------------------------------------------------*/

export interface SimplePaginationProps {
  /** Whether there's a previous page */
  canPrevious: boolean;
  /** Whether there's a next page */
  canNext: boolean;
  /** Callback for previous page */
  onPrevious: () => void;
  /** Callback for next page */
  onNext: () => void;
  /** Label for previous button */
  previousLabel?: string;
  /** Label for next button */
  nextLabel?: string;
  /** Additional class name */
  className?: string;
}

/**
 * SimplePagination - A minimal pagination with just prev/next buttons
 */
export function SimplePagination({
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
}: SimplePaginationProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Button
        variant="outline"
        size="sm"
        onClick={onPrevious}
        disabled={!canPrevious}
        className="flex items-center gap-1"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden lg:inline">{previousLabel}</span>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={onNext}
        disabled={!canNext}
        className="flex items-center gap-1"
      >
        <span className="hidden lg:inline">{nextLabel}</span>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default Pagination;
