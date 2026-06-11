"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border-[0.5px] font-medium transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border-input)] hover:bg-[var(--color-bg-hover)]",
        success:
          "bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30",
        error:
          "bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30",
        warning:
          "bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30",
        info: "bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30",
        primary:
          "bg-[var(--color-primary)]/20 text-[var(--color-primary)] border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)]/30",
        secondary:
          "bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] border-[var(--color-border-input)] hover:bg-[var(--color-bg-hover)]",
        outline:
          "bg-transparent text-[var(--color-text-primary)] border-[var(--color-border-input)] hover:bg-[var(--color-bg-hover)]",
      },
      size: {
        sm: "px-2 py-1 text-xs",
        md: "px-3 py-1 text-[12px]",
        lg: "px-4 py-2 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  /** Whether to show a dot indicator */
  dot?: boolean;
}

function Badge({
  className,
  variant,
  size,
  dot,
  children,
  ...props
}: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
