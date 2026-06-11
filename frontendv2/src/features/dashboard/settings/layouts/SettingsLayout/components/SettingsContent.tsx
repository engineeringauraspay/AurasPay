"use client";

import {
  SettingsNavigation,
  ProfileContent,
  SecurityContent,
  NotificationsContent,
  PreferencesContent,
  WalletContent,
  ApiIntegrationContent,
  type NotificationSettings,
} from "../../../components";

interface SettingsContentProps {
  activeTab: string;
  notifications: NotificationSettings;
  setNotifications: (notifications: NotificationSettings) => void;
}

/**
 * Settings content renderer - Renders content based on active tab
 */
export function SettingsContent({
  activeTab,
  notifications,
  setNotifications,
}: SettingsContentProps) {
  switch (activeTab) {
    case "Profile":
      return <ProfileContent />;
    case "Security":
      return <SecurityContent />;
    case "Notifications":
      return (
        <NotificationsContent
          notifications={notifications}
          setNotifications={setNotifications}
        />
      );
    case "Preferences":
      return <PreferencesContent />;
    case "Wallet":
      return <WalletContent />;
    case "API":
      return <ApiIntegrationContent />;
    default:
      return null;
  }
}

export { SettingsNavigation };
