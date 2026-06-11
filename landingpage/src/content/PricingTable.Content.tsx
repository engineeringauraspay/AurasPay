import { PageHeaderType } from "@/common/modules/PageHeader";
import { PricingTableType } from "@/common/modules/PricingTable";

export const PricingPageHeaderContent: PageHeaderType = {
  title: "Simple, transparent pricing",
  description:
    "Read about the technology, design, history, and business behind NextSiders. If you want to get notified about new posts, subscribe below!",
};

export default {
  title: "Simple, Transparent Pricing",
  description:
    "Choose between pay-as-you-go credits or monthly subscription plans with API access. No hidden costs, no surprises.",
  plans: [
    {
      name: "Pay as You Go",
      description: "Perfect for small businesses with occasional payment needs",
      price: "$1",
      interval: "per credit",
      features: [
        "Buy Credits Anytime",
        "Payment Links & QR Codes",
        "Basic Dashboard Analytics",
        "Email Support",
        "Credits Never Expire",
        "⚠️ No API Access",
        "Dashboard Use Only",
      ],
      buttton: {
        title: "Get Started",
        href: "/register",
        type: "secondary",
      },
    },
    {
      name: "Starter Plan",
      description: "Great for growing businesses needing API integration",
      price: "$40",
      interval: "per month",
      featured: true,
      features: [
        "250 Credits/Month",
        "Full API Access",
        "Payment Links & QR Codes",
        "Advanced Dashboard & Analytics",
        "Email Support",
        "Credits Reset Monthly",
        "Integration Support",
      ],
      buttton: {
        title: "Subscribe Now",
        href: "/register",
        type: "primary",
      },
    },
    {
      name: "Growth Plan",
      description: "Perfect for businesses with regular API usage",
      price: "$110",
      interval: "per month",
      features: [
        "850 Credits/Month",
        "Full API Access & Webhooks",
        "Custom Payment Pages",
        "Advanced Dashboard & Analytics",
        "Priority Support",
        "Credits Reset Monthly",
        "Bulk Transaction Reports",
      ],
      buttton: {
        title: "Scale Your Business",
        href: "/register",
        type: "secondary",
      },
    },
    {
      name: "Enterprise Plan",
      description: "Best for high-volume merchants and enterprise applications",
      price: "$270",
      interval: "per month",
      features: [
        "2000 Credits/Month",
        "Full API Access & Webhooks",
        "White-label Payment Pages",
        "Custom Integration Support",
        "Dedicated Account Manager",
        "Credits Reset Monthly",
        "Advanced Fraud Protection",
        "Custom Reporting & Analytics",
      ],
      buttton: {
        title: "Go Enterprise",
        href: "/register",
        type: "secondary",
      },
    },
  ],
  note: "🔷 Monthly plans include API access. Pay-as-you-go is for dashboard use only. All prices exclude Solana network fees (~$0.00025 per transaction).",
} as PricingTableType;

export const PricingTableContent = {
  title: "Simple, Transparent Pricing",
  description:
    "Choose between pay-as-you-go credits or monthly subscription plans with API access. No hidden costs, no surprises.",
  plans: [
    {
      name: "Pay as You Go",
      description: "Perfect for small businesses with occasional payment needs",
      price: "$1",
      interval: "per credit",
      features: [
        "Buy Credits Anytime",
        "Payment Links & QR Codes",
        "Basic Dashboard Analytics",
        "Email Support",
        "Credits Never Expire",
        "⚠️ No API Access",
        "Dashboard Use Only",
      ],
      buttton: {
        title: "Get Started",
        href: "/register",
        type: "secondary",
      },
    },
    {
      name: "Starter Plan",
      description: "Great for growing businesses needing API integration",
      price: "$40",
      interval: "per month",
      featured: true,
      features: [
        "250 Credits/Month",
        "Full API Access",
        "Payment Links & QR Codes",
        "Advanced Dashboard & Analytics",
        "Email Support",
        "Credits Reset Monthly",
        "Integration Support",
      ],
      buttton: {
        title: "Subscribe Now",
        href: "/register",
        type: "primary",
      },
    },
    {
      name: "Growth Plan",
      description: "Perfect for businesses with regular API usage",
      price: "$110",
      interval: "per month",
      features: [
        "850 Credits/Month",
        "Full API Access & Webhooks",
        "Custom Payment Pages",
        "Advanced Dashboard & Analytics",
        "Priority Support",
        "Credits Reset Monthly",
        "Bulk Transaction Reports",
      ],
      buttton: {
        title: "Scale Your Business",
        href: "/register",
        type: "secondary",
      },
    },
    {
      name: "Enterprise Plan",
      description: "Best for high-volume merchants and enterprise applications",
      price: "$270",
      interval: "per month",
      features: [
        "2000 Credits/Month",
        "Full API Access & Webhooks",
        "White-label Payment Pages",
        "Custom Integration Support",
        "Dedicated Account Manager",
        "Credits Reset Monthly",
        "Advanced Fraud Protection",
        "Custom Reporting & Analytics",
      ],
      buttton: {
        title: "Go Enterprise",
        href: "/register",
        type: "secondary",
      },
    },
  ],
} as PricingTableType;
