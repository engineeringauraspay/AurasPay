import { FeatureContentType } from "@/common/modules/FeatureContent";
import { useLanguage } from "@/common/contexts/LanguageProvider";
import WalletFeaturesImage from "@/assets/images/wallet-features.png";

export function useThirdFeatureContent(): FeatureContentType {
  const { t } = useLanguage();

  const features = t("landing_page.third_feature.features");
  const tags = Array.isArray(features) ? features.map((feature: any) => ({
    label: `${feature.title}: ${feature.description}`,
  })) : [];

  return {
    align: "left",
    kicker: t("landing_page.third_feature.kicker"),
    title: t("landing_page.third_feature.title"),
    description: t("landing_page.third_feature.description"),
    tags,
    image: {
      src: WalletFeaturesImage,
      alt: "AURAS Pay API Integration",
      width: 500,
      height: 400,
      border: false,
    },
  };
}

// Keep default export for backward compatibility
export default {
  align: "left",
  kicker: "Developer-First API",
  title: "Integrate Crypto Payments in Minutes, Not Months",
  description:
    "Our comprehensive API documentation and developer tools make integration effortless. From simple payment links to complex e-commerce workflows, everything you need is documented with real examples and ready-to-use code snippets.",
  tags: [
    {
      label: "Complete API Documentation: Step-by-step guides, code examples, and interactive documentation for seamless integration.",
    },
    {
      label: "E-commerce Ready: Pre-built integrations for WooCommerce, Shopify, and custom checkout flows with webhooks.",
    },
    {
      label: "Real-time Webhooks: Instant payment notifications to automate order fulfillment and customer communications.",
    },
    {
      label: "Developer Dashboard: Test payments, monitor API usage, manage keys, and debug integrations with powerful tools.",
    },
  ],
  image: {
    src: WalletFeaturesImage,
    alt: "AURAS Pay API Integration",
    width: 500,
    height: 400,
    border: false,
  },
} as FeatureContentType;
