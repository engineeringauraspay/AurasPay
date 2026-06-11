import { FeatureGridType } from "@/common/modules/FeatureGrid";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export function useFeatureGridContent(): FeatureGridType {
  const { t } = useLanguage();

  const features = t("landing_page.feature_grid.features");

  return {
    title: t("landing_page.feature_grid.title"),
    description: t("landing_page.feature_grid.description"),
    features: Array.isArray(features) ? features.map((feature: any, index: number) => {
      // First feature gets special styling
      if (index === 0) {
        return {
          icon: feature.icon,
          title: feature.title,
          description: feature.description,
          className: "sm:col-span-2 lg:col-span-3 bg-gradient-to-br from-purple-900/30 to-blue-900/30 dark:border-purple-500/50 light:border-purple-400 p-10 sm:p-12 [&>h3]:text-3xl [&>h3]:sm:text-4xl [&>h3]:font-extrabold [&>p]:text-lg [&>p]:sm:text-xl",
        };
      }
      return {
        icon: feature.icon,
        title: feature.title,
        description: feature.description,
      };
    }) : [],
  };
}

// Keep default export for backward compatibility
export default {
  title: "Why Merchants Choose AURAS Pay",
  description:
    "The only payment gateway where YOU stay in control. Built on Solana for maximum speed, minimum cost, and zero compromises.",
  features: [
    {
      icon: "💎",
      title: "0% TRANSACTION FEES",
      description: "Zero commissions. Zero per-transaction fees. No matter how large your volume is, we take 0%. You only pay a simple monthly subscription.",
      className: "sm:col-span-2 lg:col-span-3 bg-gradient-to-br from-purple-900/30 to-blue-900/30 dark:border-purple-500/50 light:border-purple-400 p-10 sm:p-12 [&>h3]:text-3xl [&>h3]:sm:text-4xl [&>h3]:font-extrabold [&>p]:text-lg [&>p]:sm:text-xl",
    },
    {
      icon: "🔷",
      title: "True Non-Custodial",
      description: "Your customers pay directly to YOUR wallet. We never touch your funds. You own your money, always.",
    },
    {
      icon: "🔗",
      title: "Payment Links & QR Codes",
      description: "Generate payment links and QR codes in seconds. Perfect for online stores, invoices, or in-person sales.",
    },
    {
      icon: "📊",
      title: "Advanced Merchant Dashboard",
      description: "Track every transaction, manage payment links, view analytics, and control your entire payment operation.",
    },
    {
      icon: "🔌",
      title: "Powerful API Integration",
      description: "Seamlessly integrate with your existing systems. RESTful API for e-commerce, invoicing, and custom applications.",
    },
    {
      icon: "🛡️",
      title: "Zero Chargeback Risk",
      description: "Crypto payments are final. No more losing money to fraudulent chargebacks or payment disputes.",
    },
    {
      icon: "🌍",
      title: "Global Reach",
      description: "Accept payments from anywhere in the world. No geographic restrictions or complex international setups.",
    },
  ],
} as FeatureGridType;
