"use client";

import { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Link } from "@/i18n/navigation";

interface DropdownItem {
  id: string;
  label?: string;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
  separator?: boolean;
  content?: ReactNode;
  preventClose?: boolean;
  className?: string;
}

interface DropdownProps {
  /** The trigger element (usually a button) */
  trigger: ReactNode;
  /** Array of dropdown menu items */
  items: DropdownItem[];
  /** Dropdown placement */
  placement?: "bottom-left" | "bottom-right" | "top-left" | "top-right";
  /** Additional CSS classes */
  className?: string;
  /** Whether to use modal style */
  modal?: boolean;
}

/**
 * Bridge component that maintains the old Dropdown API while using shadcn/ui underneath
 */
export default function Dropdown({
  trigger,
  items,
  placement = "bottom-right",
  className = "",
  modal = true,
}: DropdownProps) {
  const getSide = () => {
    if (placement.includes("top")) return "top";
    return "bottom";
  };

  const getAlign = () => {
    if (placement.includes("left")) return "start";
    return "end";
  };

  return (
    <DropdownMenu modal={modal}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        side={getSide()}
        align={getAlign()}
        className={className}
      >
        {items.map((item, index) => {
          if (item.separator) {
            return <DropdownMenuSeparator key={`separator-${index}`} />;
          }

          const itemClasses = `
            flex items-center gap-2
            ${
              item.variant === "danger"
                ? "text-red-400 focus:text-red-300 focus:bg-red-500/10"
                : ""
            }
            ${item.className ?? ""}
          `;

          return (
            <DropdownMenuItem
              key={item.id}
              onClick={item.onClick}
              disabled={item.disabled}
              className={itemClasses}
              onSelect={
                item.preventClose
                  ? (event) => event.preventDefault()
                  : undefined
              }
              asChild={!!item.href}
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className="flex items-center gap-2 w-full"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ) : item.content ? (
                item.content
              ) : (
                <>
                  {item.icon}
                  <span>{item.label}</span>
                </>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
