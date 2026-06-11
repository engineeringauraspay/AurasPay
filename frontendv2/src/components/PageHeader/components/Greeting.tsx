"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useTranslations } from "next-intl";

export function Greeting() {
  const { user } = useSelector((state: RootState) => state.auth);
  const t = useTranslations();
  const [greeting, setGreeting] = useState("");

  // Get greeting based on time of day (client-side only to avoid hydration issues)
  useEffect(() => {
    const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return t("Dashboard.goodMorning") || "Good morning";
      if (hour < 18) return t("Dashboard.goodAfternoon") || "Good afternoon";
      return t("Dashboard.goodEvening") || "Good evening";
    };

    setGreeting(getGreeting());
  }, [t]);

  return (
    <div>
      <h2 className="text-[var(--color-text-primary)] text-[18px] sm:text-[20px] md:text-[24px] font-normal">
        {greeting}, {user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "there"}! 👋
      </h2>
      <p className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] md:text-[14px] mt-1">
        Welcome back to your AURAS Pay dashboard
      </p>
    </div>
  );
}

export default Greeting;
