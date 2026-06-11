"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function LoginFormFooter() {
  const t = useTranslations("Login");

  return (
    <div className="mt-4 text-center">
      <p className="text-[var(--color-text-placeholder)] text-xs">
        {t("noAccount")}{" "}
        <Link
          href="/register"
          className="text-[var(--color-primary)] font-medium hover:underline"
        >
          {t("register")}
        </Link>
      </p>
    </div>
  );
}
