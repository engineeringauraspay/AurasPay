"use client";

interface PageTitleProps {
  /** Main title text */
  title: string;
  /** Subtitle/description text */
  subtitle?: string;
}

/**
 * PageTitle - Simple title and subtitle component for page headers
 */
export function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <div>
      <h2 className="text-[var(--color-text-primary)] text-[18px] sm:text-[20px] md:text-[24px] font-normal">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] md:text-[14px] mt-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default PageTitle;
