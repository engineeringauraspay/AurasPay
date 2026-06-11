"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useSelector } from "react-redux";
import { Shield } from "lucide-react";
import SidebarItem from "./SidebarItem";
import { sidebarNavigationConfig, settingsItemConfig } from "../config";
import { RootState } from "@/store/store";

interface SidebarNavigationProps {
  collapsed: boolean;
  pathname: string;
  locale: string;
  isRTL: boolean;
}

const AdminIcon = () => <Shield className="w-5 h-5" />;

const SidebarNavigation = memo<SidebarNavigationProps>(
  function SidebarNavigation({ collapsed, pathname, locale, isRTL }) {
    const t = useTranslations();
    const user = useSelector((state: RootState) => state.auth.user);
    const isAdmin = user?.isAdmin || user?.email === "admin@aurasepay.com" || user?.email?.includes("admin");

    const navigationClasses = `
    flex flex-col items-center w-full
    transition-all duration-300 ease-in-out
    ${collapsed ? "gap-2" : "gap-1"}
    overflow-y-auto overflow-x-hidden
    sidebar-scrollbar
  `.trim();

    const cleanPath = pathname.replace(`/${locale}`, "");

    const renderNavigationItems = () =>
      sidebarNavigationConfig.map((item) => (
        <SidebarItem
          key={item.id}
          id={item.id}
          icon={item.icon}
          label={t(item.labelKey)}
          tooltip={t(item.tooltipKey)}
          href={item.href}
          collapsed={collapsed}
          isActive={cleanPath === item.href}
          tooltipPosition={isRTL ? "left" : "right"}
        />
      ));

    const renderSettingsItem = () => (
      <SidebarItem
        id={settingsItemConfig.id}
        icon={settingsItemConfig.icon}
        label={t(settingsItemConfig.labelKey)}
        tooltip={t(settingsItemConfig.tooltipKey)}
        href={settingsItemConfig.href}
        collapsed={collapsed}
        isActive={cleanPath === settingsItemConfig.href}
        tooltipPosition={isRTL ? "left" : "right"}
      />
    );

    return (
      <nav className={navigationClasses}>
        {renderNavigationItems()}
        <div className="mt-2">{renderSettingsItem()}</div>
        {isAdmin && (
          <>
            <div className="w-8 border-t border-[var(--color-border-primary)] my-1 opacity-40" />
            <SidebarItem
              id="admin"
              icon={<AdminIcon />}
              label={t("Sidebar.admin")}
              tooltip={t("Sidebar.adminTooltip")}
              href="/admin"
              collapsed={collapsed}
              isActive={cleanPath === "/admin"}
              tooltipPosition={isRTL ? "left" : "right"}
            />
          </>
        )}
      </nav>
    );
  }
);

export default SidebarNavigation;
