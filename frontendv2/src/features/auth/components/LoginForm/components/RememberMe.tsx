"use client";

import { UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { LoginFormData } from "../hooks";

interface RememberMeProps {
  register: UseFormRegister<LoginFormData>;
}

export function RememberMe({ register }: RememberMeProps) {
  const t = useTranslations("Login");

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Checkbox {...register("rememberMe")} id="rememberMe" />
        <Label htmlFor="rememberMe" className="text-xs cursor-pointer">
          {t("rememberMe")}
        </Label>
      </div>
      <Link
        href="/forgot-password"
        className="text-xs text-[var(--color-text-tertiary)] hover:text-[var(--color-primary)] transition-colors"
      >
        {t("forgotPassword")}
      </Link>
    </div>
  );
}
