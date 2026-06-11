"use client";

import { useTranslations } from "next-intl";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { logoutUser } from "@/store/slices/authSlice";
import { IconUser, IconSettings, IconLogout } from "@tabler/icons-react";
import { Button, Avatar } from "@/components/ui";
import Dropdown from "@/components/dropdown";
import { LanguageSelector } from "../LanguageSelector";
import { useRouter } from "@/i18n/navigation";

interface UserDropdownProps {
  className?: string;
}

/**
 * User dropdown with avatar, name, and menu options
 */
export function UserDropdown({ className = "" }: UserDropdownProps) {
  const t = useTranslations("Header");
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    router.push("/login");
  };

  if (!user) return null;

  const userMenuItems = [
    {
      id: "profile",
      label: t("profile"),
      icon: <IconUser className="w-4 h-4" stroke={1.5} />,
      href: "/dashboard/settings",
    },
    {
      id: "settings",
      label: t("settings"),
      icon: <IconSettings className="w-4 h-4" stroke={1.5} />,
      href: "/dashboard/settings",
    },
    {
      id: "language",
      content: (
        <div className="w-full lg:hidden pt-2 mt-2 border-t border-[var(--color-border-primary)]/60">
          <LanguageSelector variant="list" />
        </div>
      ),
      preventClose: true,
      className: "lg:hidden cursor-default px-0",
    },
    {
      id: "logout",
      label: t("logout"),
      icon: <IconLogout className="w-4 h-4" stroke={1.5} />,
      onClick: handleLogout,
      variant: "danger" as const,
    },
  ];

  return (
    <Dropdown
      modal={false}
      trigger={
        <Button
          variant="ghost"
          className={`flex items-center gap-2 sm:gap-2.5 md:gap-3 px-1.5 sm:px-2 border-0! hover:bg-[var(--color-bg-hover)] min-w-0 ${className}`}
        >
          <Avatar
            src={user.avatar ?? undefined}
            alt={user.name ?? user.email}
            size="xs"
            variant="square"
            className="flex-shrink-0"
            fallback={<IconUser className="w-4 h-4" stroke={1.5} />}
          />
          <span className="text-[var(--color-text-primary)] text-xs sm:text-sm text-start hidden sm:block truncate">
            {user.name ?? user.email}
          </span>
        </Button>
      }
      items={userMenuItems}
      placement="bottom-right"
      className="w-auto"
    />
  );
}

export default UserDropdown;
