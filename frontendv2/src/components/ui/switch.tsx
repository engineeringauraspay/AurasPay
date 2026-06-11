"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const switchVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "w-9 h-5",
        md: "w-12 h-6",
        lg: "w-14 h-7",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const switchThumbVariants = cva(
  "absolute bg-white rounded-full transition-transform shadow-sm",
  {
    variants: {
      size: {
        sm: "top-0.5 w-4 h-4",
        md: "top-1 w-4 h-4",
        lg: "top-1 w-5 h-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    VariantProps<typeof switchVariants> {
  checked: boolean;
  onChange: () => void;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked, onChange, size, disabled, ...props }, ref) => {
    const getThumbPosition = () => {
      switch (size) {
        case "sm":
          return checked ? "ms-[18px]" : "ms-0.5";
        case "lg":
          return checked ? "ms-[30px]" : "ms-1";
        default:
          return checked ? "ms-6" : "ms-1";
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        disabled={disabled}
        className={cn(
          switchVariants({ size }),
          checked
            ? "bg-[var(--color-primary)]"
            : "bg-gray-300 dark:bg-gray-600",
          className
        )}
        {...props}
      >
        <span
          className={cn(switchThumbVariants({ size }), getThumbPosition())}
        />
      </button>
    );
  }
);
Switch.displayName = "Switch";

export { Switch, switchVariants };
