"use client";

import { useTranslations } from "next-intl";
import { useSettingsState } from "./hooks";
import { SettingsContent, SettingsNavigation } from "./components";

export function SettingsLayout() {
  const t = useTranslations("Settings");

  const tabs = [
    { key: "Profile", label: t("profile") },
    { key: "Security", label: t("security") },
    { key: "Wallet", label: t("wallet") },
    { key: "API", label: t("apiIntegration") },
    { key: "Notifications", label: t("notifications") },
    { key: "Preferences", label: t("preferences") },
  ];

  const {
    activeTab,
    setActiveTab,
    notifications,
    setNotifications,
    activeTabLabel,
  } = useSettingsState(tabs);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <SettingsNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabs={tabs}
        />

        {/* Settings Content */}
        <div className="lg:col-span-3 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
          <h3 className="text-[var(--color-text-primary)] text-[20px] font-normal mb-6">
            {activeTabLabel}
          </h3>
          <SettingsContent
            activeTab={activeTab}
            notifications={notifications}
            setNotifications={setNotifications}
          />
        </div>
      </div>
    </div>
  );
}
