import { CallToActionBlockType } from "@/common/modules/CallToActionBlock";

export default {
  kicker: "Ready to Experience the Future?",
  title: "Download AURAS Wallet",
  description:
    "Access a self-custodial wallet designed for user-controlled virtual asset storage.",
  buttons: [
    { title: "Download for iOS", href: "#ios", type: "primary" },
    { title: "Get it on Google Play", href: "https://play.google.com/store/apps/details?id=com.auraswallet.app", type: "secondary" },
  ],
} as CallToActionBlockType;
