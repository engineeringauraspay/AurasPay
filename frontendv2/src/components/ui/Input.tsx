"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const inputVariants = cva(
  "flex w-full rounded-lg border transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--color-text-placeholder)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-bg-input)] border-[var(--color-border-tertiary)] text-[var(--color-text-primary)] focus:border-[var(--color-primary)]/50",
        glass:
          "bg-[var(--color-bg-hover)]/50 border-[var(--color-border-tertiary)] text-[var(--color-text-primary)] focus:border-[var(--color-primary)]/50 backdrop-blur-sm",
        outlined:
          "bg-transparent border-[var(--color-border-tertiary)] text-[var(--color-text-primary)] focus:border-[var(--color-primary)]/50",
      },
      size: {
        sm: "h-8 px-3 py-2 text-sm",
        md: "h-10 px-4 py-2 text-[14px]",
        lg: "h-12 px-4 py-3 text-base",
      },
      state: {
        default: "",
        error: "border-red-500 focus:border-red-500 bg-red-500/10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      state: "default",
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  /** Error message to display */
  errorMessage?: string;
  /** Label text */
  label?: string;
  /** Helper text */
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      size,
      state,
      errorMessage,
      label,
      helperText,
      ...props
    },
    ref
  ) => {
    const effectiveState = errorMessage ? "error" : state;

    return (
      <div className="w-full">
        {label && (
          <label className="block text-[var(--color-text-secondary)] text-sm font-medium mb-2">
            {label}
          </label>
        )}
        <input
          className={cn(
            inputVariants({ variant, size, state: effectiveState }),
            className
          )}
          ref={ref}
          {...props}
        />
        {errorMessage && (
          <p className="mt-1 text-sm text-red-400">{errorMessage}</p>
        )}
        {helperText && !errorMessage && (
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input, inputVariants };
