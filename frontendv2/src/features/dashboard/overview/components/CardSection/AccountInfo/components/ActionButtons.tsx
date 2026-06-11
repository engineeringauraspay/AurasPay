"use client";

import { useRouter } from "next/navigation";
import { ActionButton } from "./ActionButton";
import { actionButtonIcons } from "../config/accountInfo.config";

const ACTIONS = [
  { id: "create",  label: "Create Link", href: "/dashboard/create-payment" },
  { id: "history", label: "History",     href: "/dashboard/payments" },
  { id: "copy",    label: "Copy Key",    href: "/dashboard/settings" },
  { id: "api",     label: "API Docs",    href: "/dashboard/api-docs" },
];

export function ActionButtons() {
  const router = useRouter();

  return (
    <div className="flex flex-wrap justify-start gap-2 sm:gap-3 md:gap-5">
      {ACTIONS.map((action) => (
        <ActionButton
          key={action.id}
          icon={actionButtonIcons[action.id]?.("w-4 h-4 md:w-5 md:h-5") ?? actionButtonIcons["copy"]("w-4 h-4 md:w-5 md:h-5")}
          label={action.label}
          onClick={() => router.push(action.href)}
          delay={0}
        />
      ))}
    </div>
  );
}
