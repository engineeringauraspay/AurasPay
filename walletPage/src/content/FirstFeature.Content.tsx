import { FeatureContentType } from "@/common/modules/FeatureContent";
import SecurityVaultImage from "@/assets/images/phrase-removebg-preview.png";

export default {
  position: "left",
  kicker: "Unbreakable Security",
  title: "Your Keys. Your Control.",
  description:
    "AURAS Wallet is a self-custodial software wallet. Private keys and recovery information are generated for the user and remain under the user's control at all times.",
  buttons: [
    { title: "Learn About Security", href: "#security", type: "secondary" },
  ],
  features: [
    {
      title: "Non-Custodial Architecture",
      description: "Your private keys never leave your device. Complete sovereignty over your crypto assets.",
    },
    {
      title: "Biometric Protection",
      description: "Face ID, Touch ID, and PIN protection. Multiple layers of authentication for ultimate security.",
    },
    {
      title: "Hardware Integration",
      description: "Seamless integration with Ledger and Trezor hardware wallets for cold storage security.",
    },
    {
      title: "Advanced Encryption",
      description: "Military-grade AES-256 encryption protects your seed phrases and transaction data.",
    },
  ],
  image: {
    src: SecurityVaultImage,
    alt: "AURAS Wallet Security Features",
    width: 500,
    height: 400,
    border: false,
  },
} as FeatureContentType;
