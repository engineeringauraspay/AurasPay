"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { IconBrandGoogle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

interface SocialLoginButtonsProps {
  onGoogleLogin: (credential: string) => void;
  variant?: "stacked" | "inline";
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

let _gsiInitialized = false;

export default function SocialLoginButtons({
  onGoogleLogin,
  variant = "stacked",
}: SocialLoginButtonsProps) {
  const t = useTranslations("Login");
  // Keep callback ref current so initialize() closure always calls the latest handler
  // without adding onGoogleLogin to effect deps (which would re-run the effect).
  const callbackRef = useRef(onGoogleLogin);
  callbackRef.current = onGoogleLogin;

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || _gsiInitialized) return;

    const initGoogle = () => {
      if (!window.google || _gsiInitialized) return;
      _gsiInitialized = true;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: { credential: string }) => {
          callbackRef.current(response.credential);
        },
      });
    };

    if (window.google) {
      initGoogle();
    } else {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener("load", initGoogle, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.onload = initGoogle;
        script.async = true;
        document.head.appendChild(script);
      }
    }
  }, []); // empty deps — callback stays current via ref

  const handleGoogleClick = () => {
    window.google?.accounts.id.prompt();
  };

  const Divider = () => (
    <div className="relative">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-[var(--color-border-secondary)]" />
      </div>
      <div className="relative flex justify-center text-xs">
        <span className="px-2 bg-[var(--color-bg-card)] text-[var(--color-text-muted)]">
          {t("orContinueWith")}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <Divider />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleGoogleClick}
        className="w-full"
        icon={<IconBrandGoogle className="w-4 h-4 text-[var(--color-google)]" />}
      >
        Google
      </Button>
    </div>
  );
}
