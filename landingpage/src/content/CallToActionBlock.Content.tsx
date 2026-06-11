import { CallToActionBlockType } from "@/common/modules/CallToActionBlock";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export function useCallToActionContent(): CallToActionBlockType {
  const { t } = useLanguage();

  return {
    title: t("landing_page.call_to_action.title"),
    description: t("landing_page.call_to_action.description"),
    buttons: [
      { title: t("landing_page.call_to_action.buttons.primary"), href: "/register", type: "primary" },
      { title: t("landing_page.call_to_action.buttons.secondary"), href: "/#contact", type: "secondary" },
    ],
  };
}

// Keep default export for backward compatibility
export default {
  title: "Ready to Break Free from Payment Processors?",
  description:
    "Join the merchant revolution! Get paid directly with zero chargebacks, instant settlements, and the lowest fees in crypto. Your customers pay you directly - no middlemen taking your hard-earned profits. Built on Solana for lightning speed and rock-bottom costs.",
  buttons: [
    { title: "Claim Your Spot", href: "/register", type: "primary" },
    { title: "See Live Demo", href: "/#contact", type: "secondary" },
  ],
} as CallToActionBlockType;
