"use client";

import { IconBell } from "@tabler/icons-react";
import { IconButton, Badge } from "@/components/ui";

interface NotificationTriggerProps {
  unreadCount: number;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Notification bell trigger button with badge
 */
export function NotificationTrigger({
  unreadCount,
  onClick,
  ariaLabel,
}: NotificationTriggerProps) {
  return (
    <IconButton
      onClick={onClick}
      className="relative"
      aria-label={ariaLabel}
      icon={
        <>
          <IconBell
            className="w-5 h-5 text-[var(--color-text-primary)]"
            stroke={1.5}
          />

          {unreadCount > 0 && (
            <Badge
              variant="error"
              size="sm"
              className="absolute top-0 -end-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[10px] font-medium"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </>
      }
    />
  );
}
