import { HeroType } from "@/common/modules/Hero";
import { useLanguage } from "@/common/contexts/LanguageProvider";
import ImageDashboard from "@/assets/images/Hero.Dashboard.jpeg";

export function useHeroContent(): HeroType {
  const { t } = useLanguage();

  return {
    title: t("landing_page.hero.title"),
    description: t("landing_page.hero.description"),
    buttons: [
      {
        title: t("landing_page.hero.buttons.primary"),
        href: "/register",
        type: "primary"
      },
      {
        title: t("landing_page.hero.buttons.secondary"),
        href: "/#how-it-works",
        type: "secondary"
      },
    ],
    image: {
      src: ImageDashboard,
      width: 1000,
    },
  };
}

// Keep default export for backward compatibility but it won't have translations
export default {
  title: "Accept Crypto Payments for Your Business",
  description:
    "Start receiving BTC, ETH, SOL and USDC directly to your wallet with a simple on-chain checkout. No intermediaries, no delays, and no technical setup. Auras Pay is the easiest way for businesses to accept crypto payments in minutes.",
  buttons: [
    { title: "Start Accepting Crypto", href: "/register", type: "primary" },
    { title: "See How It Works", href: "/#how-it-works", type: "secondary" },
  ],
  image: {
    src: ImageDashboard,
    width: 1000,
  },
} as HeroType;
