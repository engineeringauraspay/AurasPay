"use client";

import { useTranslations } from "next-intl";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { AppDispatch } from "@/store/store";
import { logoutUser } from "@/store/slices/authSlice";
import { FOOTER_ACTIONS } from "./config";

interface Tab {
  key: string;
  label: string;
}

interface SettingsNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabs: Tab[];
}

export default function SettingsNavigation({
  activeTab,
  setActiveTab,
  tabs,
}: SettingsNavigationProps) {
  const t = useTranslations("Settings");
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const handleFooterAction = (id: string) => {
    if (id === "signout") {
      dispatch(logoutUser());
      router.push("/login");
    }
  };

  return (
    <div className="lg:col-span-1 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
      <div className="space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`w-full text-start px-4 py-3 rounded-lg transition-all ${
              activeTab === tab.key
                ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-s-2 border-[var(--color-primary)]"
                : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-hover)]"
            }`}
          >
            <span className="text-[14px]">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 pt-8 border-t border-[var(--color-border-primary)] space-y-2">
        {FOOTER_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={() => handleFooterAction(action.id)}
              className={`w-full text-start px-4 py-3 rounded-lg transition-all ${action.className}`}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span className="text-[14px]">{t(action.labelKey)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
