"use client";

import { useTranslations } from "next-intl";
import SettingRow from "../SettingRow";
import { Switch } from "@/components/ui/switch";
import SettingsSection from "@/components/settings-section";
import { NOTIFICATION_ROWS, NOTIFICATION_SECTION } from "./config";

export interface NotificationSettings {
  emailAlerts: boolean;
  pushNotifications: boolean;
  smsAlerts: boolean;
  marketingEmails: boolean;
}

interface NotificationsContentProps {
  notifications: NotificationSettings;
  setNotifications: (notifications: NotificationSettings) => void;
}

export default function NotificationsContent({
  notifications,
  setNotifications,
}: NotificationsContentProps) {
  const t = useTranslations("Settings");

  const toggleNotification = (key: keyof NotificationSettings) => {
    setNotifications({
      ...notifications,
      [key]: !notifications[key],
    });
  };

  const SectionIcon = NOTIFICATION_SECTION.icon;

  return (
    <div className="space-y-8">
      <SettingsSection
        title={t(NOTIFICATION_SECTION.titleKey)}
        description={t(NOTIFICATION_SECTION.descriptionKey)}
        icon={<SectionIcon className="w-5 h-5" />}
      >
        {NOTIFICATION_ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <SettingRow
              key={row.id}
              icon={<Icon className="w-5 h-5" />}
              title={t(row.titleKey)}
              description={t(row.descriptionKey)}
              action={
                <Switch
                  checked={notifications[row.stateKey]}
                  onChange={() => toggleNotification(row.stateKey)}
                />
              }
            />
          );
        })}
      </SettingsSection>
    </div>
  );
}
