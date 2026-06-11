import { FeatureContentType } from "@/common/modules/FeatureContent";
import { useLanguage } from "@/common/contexts/LanguageProvider";
import SecurityVaultImage from "@/assets/images/security-vault..png";

export function useFirstFeatureContent(): FeatureContentType {
  const { t } = useLanguage();

  const features = t("landing_page.first_feature.features");
  const tags = Array.isArray(features) ? features.map((feature: any) => ({
    label: `${feature.title}: ${feature.description}`,
  })) : [];

  return {
    align: "left",
    kicker: t("landing_page.first_feature.kicker"),
    title: t("landing_page.first_feature.title"),
    description: t("landing_page.first_feature.description"),
    tags,
    image: {
      src: SecurityVaultImage,
      alt: "AURAS Pay Non-Custodial Security",
      width: 500,
      height: 400,
      border: false,
    },
  };
}

// Keep default export for backward compatibility
export default {
  align: "left",
  kicker: "True Non-Custodial",
  title: "Your Customers Pay You Directly",
  description:
    "AURAS Pay revolutionizes merchant payments by removing ALL middlemen. Your customers send crypto directly to YOUR wallet - we never touch your funds. Zero custody risk, zero frozen accounts, zero payment processor interference. You own your money, always.",
  tags: [
    {
      label: "Direct Wallet Payments: Payments flow directly from customer to your wallet. No intermediary accounts or custody risks.",
    },
    {
      label: "Zero Payment Holds: Your money arrives instantly. No waiting periods, no account reviews, no frozen funds.",
    },
    {
      label: "Complete Ownership: You control your wallet, your keys, your funds. True financial sovereignty for merchants.",
    },
    {
      label: "Instant Settlement: Solana's sub-second confirmations mean immediate payment finality. No settlement delays.",
    },
  ],
  image: {
    src: SecurityVaultImage,
    alt: "AURAS Pay Non-Custodial Security",
    width: 500,
    height: 400,
    border: false,
  },
} as FeatureContentType;
