import { FooterType } from "@/common/modules/Footer";

export default {
  description:
    "AURAS Wallet is a self-custodial software wallet that allows users to manage virtual assets while maintaining full control over their private keys. Private keys are generated under the user's control and are not accessed, stored, or managed by AURAS. Users are solely responsible for the storage and security of their private keys and assets.",
  disclaimer:
    "Non-VASP Disclaimer: AURAS Wallet is a non-custodial DLT platform licensed under DMCC. It does not provide any VARA-regulated services, including custody, exchange, payments, lending, or brokerage. All transactions occur directly between users. | Disclaimer: AURAS Wallet provides blockchain-powered software for virtual asset storage. We do not store, hold, trade, or manage digital assets on behalf of users. | Licence Number DMCC-975093",
  copyright: "AURAS Technologies MENA FZCO. All rights reserved.",
  copyrightNote:
    "Auras wallet is not a bank and not a payment service provider (PSP), or a financial institution. It operates solely as Distributed Ledger Technology (DLT) software platform and does not provide regulated financial services. All trademarks, trade names, and logos displayed on this website are the property of their respective owners and are used for identification purposes only.",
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
        // {
        //   title: "Pricing",
        //   href: "/pricing",
        // },
        // {
        //   title: "Service Description",
        //   href: "/service-description",
        // },
        // {
        //   title: "FAQ",
        //   href: "/#faq",
        // },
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
      ],
    },
  ],
} as FooterType;
