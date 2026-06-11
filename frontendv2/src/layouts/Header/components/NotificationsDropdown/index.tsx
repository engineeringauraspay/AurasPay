"use client";

import { useState, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useNotifications, useClickOutside } from "./hooks";
import {
  NotificationTrigger,
  NotificationHeader,
  NotificationList,
  NotificationFooter,
} from "./components";

/**
 * Notifications dropdown with modular components
 */
export function NotificationsDropdown() {
  const t = useTranslations("Dashboard");

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const closeDropdown = useCallback(() => setIsOpen(false), []);
  useClickOutside(dropdownRef, isOpen, closeDropdown);

  const handleSettingsClick = () => {
    setIsOpen(false);
    // TODO: Navigate to notification settings
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <NotificationTrigger
        unreadCount={unreadCount}
        onClick={() => setIsOpen(!isOpen)}
        ariaLabel={t("notifications")}
      />

      {isOpen && (
        <div className="absolute end-0 top-full mt-2 w-72 sm:w-80 bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl shadow-xl z-50 max-h-80 sm:max-h-96 overflow-hidden max-w-[calc(100vw-2rem)]">
          <NotificationHeader
            title={t("notifications")}
            unreadCount={unreadCount}
            markAllReadLabel={t("markAllRead") || "Mark all read"}
            onMarkAllRead={markAllAsRead}
          />

          <NotificationList
            notifications={notifications}
            onMarkAsRead={markAsRead}
            onRemove={removeNotification}
            emptyMessage={t("noNotifications") || "No notifications"}
            markAsReadLabel={t("markAsRead") || "Mark as read"}
            removeLabel={t("remove") || "Remove"}
          />

          <NotificationFooter
            settingsLabel={t("notificationSettings") || "Notification Settings"}
            onSettingsClick={handleSettingsClick}
          />
        </div>
      )}
    </div>
  );
}

export default NotificationsDropdown;
