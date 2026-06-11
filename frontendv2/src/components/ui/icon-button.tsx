"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const iconButtonVariants = cva(
  "flex items-center justify-center cursor-pointer transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-bg-hover)]/50 hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
        ghost:
          "bg-transparent hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
        outline:
          "bg-transparent border border-[var(--color-border-primary)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
        primary:
          "bg-[var(--color-primary)]/20 hover:bg-[var(--color-primary)]/30 text-[var(--color-primary)]",
      },
      size: {
        sm: "w-8 h-8",
        md: "w-9 h-9 sm:w-10 sm:h-10",
        lg: "w-10 h-10 sm:w-12 sm:h-12",
      },
      rounded: {
        full: "rounded-full",
        xl: "rounded-xl",
        lg: "rounded-lg",
        md: "rounded-md",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "md",
      rounded: "xl",
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  /** Icon element to render */
  icon: React.ReactNode;
}

/**
 * IconButton - Reusable icon button component
 *
 * Variants: default, ghost (default), outline, primary
 * Sizes: sm, md (default), lg
 * Rounded: full, xl (default), lg, md
 */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant, size, rounded, icon, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          iconButtonVariants({ variant, size, rounded }),
          className
        )}
        {...props}
      >
        {icon}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton, iconButtonVariants };
