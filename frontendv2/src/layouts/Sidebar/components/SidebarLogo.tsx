"use client";

import { memo } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { SidebarLogoProps } from "../types";

const SidebarLogo = memo<SidebarLogoProps>(function SidebarLogo({
  collapsed = false,
}) {
  return (
    <Link
      href="/dashboard"
      className="flex items-center justify-center mb-4 sm:mb-5"
      aria-label="Go to Overview"
    >
      <div className={`relative ${collapsed ? "w-[32px] h-[32px]" : "w-[40px] h-[40px]"}`}>
        <Image
          src="/favicon.png"
          alt="AurasPay"
          fill
          className="object-contain"
        />
      </div>
    </Link>
  );
});

export default SidebarLogo;
