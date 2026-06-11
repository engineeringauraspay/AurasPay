import { HeroType } from "@/common/modules/Hero";

import HeroImage from "@/assets/images/hero.png";

export default {
  notfication: {
    tag: "New",
    text: "User-Controlled Private Key Storage",
    button: "Learn More",
    href: "#features",
  },
  title: "AURAS Wallet - Self-Custodial Storage for Virtual Assets",
  description:
    "AURAS Wallet is a self-custodial software wallet designed for the storage of virtual assets. Private keys are created and controlled solely by the user. Users decide how and where their private keys are stored.",
  buttons: [
    { title: "Download Wallet", href: "#download", type: "primary" },
    { title: "Explore Features", href: "/#features", type: "secondary" },
  ],
  image: {
    src: HeroImage,
    width: 1000,
  },
} as HeroType;
