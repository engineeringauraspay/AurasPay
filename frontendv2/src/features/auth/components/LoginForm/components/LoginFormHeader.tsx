"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

export function LoginFormHeader() {
  const t = useTranslations("Login");

  return (
    <div className="text-center mb-6">
      <a href="https://auraspay.com" className="inline-block mb-5">
        <Image
          src="/auraspay-official-logo.png"
          alt="AurasPay"
          width={160}
          height={40}
          style={{ height: "auto", width: "160px" }}
          priority
        />
      </a>
      <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
        {t("title")}
      </h1>
      <p className="text-[var(--color-text-muted)] text-sm">{t("subtitle")}</p>
    </div>
  );
}
