import { FeatureContentType } from "@/common/modules/FeatureContent";
import { useLanguage } from "@/common/contexts/LanguageProvider";
import SpeedDashboardImage from "@/assets/images/speed-dashboard.png";

export function useSecondFeatureContent(): FeatureContentType {
  const { t } = useLanguage();

  const features = t("landing_page.second_feature.features");
  const tags = Array.isArray(features) ? features.map((feature: any) => ({
    label: `${feature.title}: ${feature.description}`,
  })) : [];

  return {
    align: "right",
    kicker: t("landing_page.second_feature.kicker"),
    title: t("landing_page.second_feature.title"),
    description: t("landing_page.second_feature.description"),
    tags,
    image: {
      src: SpeedDashboardImage,
      alt: "AURAS Pay Developer Dashboard",
      width: 500,
      height: 400,
      border: false,
    },
  };
}

// Keep default export for backward compatibility
export default {
  align: "right",
  kicker: "Powerful Integration",
  title: "Built for Developers, Loved by Merchants",
  description:
    "Integrate AURAS Pay into any system with our comprehensive RESTful API. Create payment links, track transactions, manage invoices, and automate everything. From simple e-commerce stores to complex enterprise systems - we've got you covered.",
  tags: [
    {
      label: "RESTful API: Clean, well-documented API for seamless integration with any platform or custom application.",
    },
    {
      label: "Real-time Webhooks: Get instant notifications for payments, confirmations, and transaction status changes.",
    },
    {
      label: "Payment Links & QR Codes: Generate payment links and QR codes programmatically or from your merchant dashboard.",
    },
    {
      label: "Advanced Analytics: Track revenue, monitor payment flows, and analyze customer behavior with detailed reporting.",
    },
  ],
  image: {
    src: SpeedDashboardImage,
    alt: "AURAS Pay Developer Dashboard",
    width: 500,
    height: 400,
    border: false,
  },
} as FeatureContentType;
