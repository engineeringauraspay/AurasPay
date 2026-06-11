import { FooterType } from "@/common/modules/Footer";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export function useFooterContent(): FooterType {
  const { t, language } = useLanguage();

  const linkGroups = t("landing_page.footer.link_groups");

  // Get the description and replace the website URL based on language
  const description = t("landing_page.footer.description");
  const websiteUrl = language === 'ar' ? 'auraspay.com/ar' : 'auraspay.com';
  const updatedDescription = typeof description === 'string'
    ? description.replace(/Website:\s*(www\.)?auraspay\.com(?!\/ar)/g, `Website: ${websiteUrl}`)
    : description;

  return {
    description: updatedDescription,
    disclaimer: t("landing_page.footer.disclaimer"),
    copyright: t("landing_page.footer.copyright"),
    email: "support@auraspay.com",
    twitter: {
      title: "Twitter",
      link: "https://x.com/auras_wallet",
    },
    facebook: {
      title: "Facebook",
      link: "https://www.facebook.com/share/16hgaEA3Pv/",
    },
    instagram: {
      title: "LinkedIn",
      link: "https://www.linkedin.com/company/auras-technolgies-mena-fzco/",
    },
    linkGroups: Array.isArray(linkGroups) ? linkGroups.map((group: any) => ({
      title: group.title,
      links: Array.isArray(group.links) ? group.links : [],
    })) : [],
  };
}

// Keep default export for backward compatibility
export default {
  description:
    "AURAS Pay is a blockchain payment gateway API that enables merchants to accept direct on-chain cryptocurrency payments securely and transparently — without intermediaries, custody, or payment processing. It provides simple integration through APIs, plugins, and merchant tools for seamless blockchain transactions.\n\nCompany Address:\nAURAS Technologies MENA FZCO\nUnit No: UT-12-CO-223\nDMCC Business Centre, Level 12, Uptown Tower\nDubai, United Arab Emirates\n\nEmail: support@auraspay.com\nWebsite: www.auraspay.com",
  disclaimer:
    "Non-VASP Disclaimer: AURAS Pay is a non-custodial DLT platform licensed under DMCC. It does not provide any VARA-regulated services, including custody, exchange, payments, lending, or brokerage. All transactions occur directly between merchants and users.\n\nDisclaimer: Auras Pay provides blockchain-powered SaaS infrastructure for Web3 payments. We do not store, hold, trade, or manage digital assets on behalf of users. Licence Number DMCC-975093",
  copyright: "AURAS Technologies MENA FZCO. All rights reserved.",
  email: "support@auraspay.com",
  twitter: {
    title: "Twitter",
    link: "https://x.com/auras_wallet",
  },
  facebook: {
    title: "Facebook",
    link: "https://www.facebook.com/share/16hgaEA3Pv/",
  },
  instagram: {
    title: "LinkedIn",
    link: "https://www.linkedin.com/company/auras-technolgies-mena-fzco/",
  },

  linkGroups: [
    {
      title: "Pages",
      links: [
        {
          title: "Features",
          href: "/#features",
        },
        {
          title: "API Docs",
          href: "/api-docs",
        },
        {
          title: "Pricing",
          href: "/pricing",
        },
        {
          title: "Auras Pos",
          href: "/pos",
        },
        {
          title: "Service Description",
          href: "/service-description",
        },
        {
          title: "FAQ",
          href: "/#faq",
        },
        {
          title: "Wallet",
          href: "https://wallet.auraspay.com",
        },
      ],
    },
    {
      title: "Legal",
      links: [
        {
          title: "Terms of Use",
          href: "/terms-of-use",
        },
        {
          title: "Privacy Policy",
          href: "/privacy-policy",
        },
        {
          title: "Risk Disclosure",
          href: "/risk-disclosure",
        },
        {
          title: "API Terms",
          href: "/api-terms",
        },
        {
          title: "Refund Policy",
          href: "/refund-policy",
        },
      ],
    },
  ],
} as FooterType;
