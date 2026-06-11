"use client";

import type { Notification } from "../types";
import { NotificationItem } from "./NotificationItem";

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onRemove: (id: string) => void;
  emptyMessage: string;
  markAsReadLabel: string;
  removeLabel: string;
}

/**
 * Scrollable list of notifications
 */
export function NotificationList({
  notifications,
  onMarkAsRead,
  onRemove,
  emptyMessage,
  markAsReadLabel,
  removeLabel,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <div className="p-3 sm:p-4 text-center text-[var(--color-text-muted)] text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="max-h-48 sm:max-h-64 overflow-y-auto">
      {notifications.map((notification, index) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          index={index}
          onMarkAsRead={onMarkAsRead}
          onRemove={onRemove}
          markAsReadLabel={markAsReadLabel}
          removeLabel={removeLabel}
        />
      ))}
    </div>
  );
}
