"use client";

import { LogIn, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  isLoading: boolean;
}

export function SubmitButton({ isLoading }: SubmitButtonProps) {
  const t = useTranslations("Login");

  return (
    <Button
      type="submit"
      disabled={isLoading}
      className="w-full"
      icon={
        isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <LogIn className="w-4 h-4" />
        )
      }
    >
      {isLoading ? t("signingIn") : t("signIn")}
    </Button>
  );
}
