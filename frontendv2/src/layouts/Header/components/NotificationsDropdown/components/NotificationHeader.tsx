"use client";

interface NotificationHeaderProps {
  title: string;
  unreadCount: number;
  markAllReadLabel: string;
  onMarkAllRead: () => void;
}

/**
 * Header section of the notifications dropdown
 */
export function NotificationHeader({
  title,
  unreadCount,
  markAllReadLabel,
  onMarkAllRead,
}: NotificationHeaderProps) {
  return (
    <div className="p-3 sm:p-4 border-b border-[var(--color-border-primary)]">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-[var(--color-text-primary)] text-sm sm:text-base">
          {title}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs sm:text-sm text-[var(--color-primary)] hover:underline"
          >
            {markAllReadLabel}
          </button>
        )}
      </div>
    </div>
  );
}
