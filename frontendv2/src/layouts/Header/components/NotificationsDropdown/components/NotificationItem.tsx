"use client";

import { IconCheck, IconX } from "@tabler/icons-react";
import type { Notification } from "../types";
import { getTypeColor } from "../config";

interface NotificationItemProps {
  notification: Notification;
  index: number;
  onMarkAsRead: (id: string) => void;
  onRemove: (id: string) => void;
  markAsReadLabel: string;
  removeLabel: string;
}

/**
 * Individual notification item
 */
export function NotificationItem({
  notification,
  onMarkAsRead,
  onRemove,
  markAsReadLabel,
  removeLabel,
}: NotificationItemProps) {
  return (
    <div
      className={`p-3 sm:p-4 border-b border-[var(--color-border-primary)] last:border-b-0 hover:bg-[var(--color-bg-hover)] transition-colors ${
        !notification.isRead ? "bg-[var(--color-bg-secondary)]/50" : ""
      }`}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        {/* Type indicator */}
        <div
          className={`w-2 h-2 rounded-full mt-1.5 sm:mt-2 flex-shrink-0 ${getTypeColor(
            notification.type
          )}`}
        />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-[var(--color-text-primary)] text-xs sm:text-sm leading-tight">
            {notification.title}
          </h4>
          <p className="text-[var(--color-text-muted)] text-xs sm:text-sm mt-0.5 sm:mt-1 leading-relaxed">
            {notification.message}
          </p>
          <p className="text-[var(--color-text-muted)] opacity-70 text-[10px] sm:text-xs mt-1 sm:mt-2">
            {notification.time}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
          {!notification.isRead && (
            <button
              onClick={() => onMarkAsRead(notification.id)}
              className="p-1 rounded hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
              title={markAsReadLabel}
            >
              <IconCheck className="w-3 h-3" stroke={2} />
            </button>
          )}
          <button
            onClick={() => onRemove(notification.id)}
            className="p-1 rounded hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-red-500 transition-colors"
            title={removeLabel}
          >
            <IconX className="w-3 h-3" stroke={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
