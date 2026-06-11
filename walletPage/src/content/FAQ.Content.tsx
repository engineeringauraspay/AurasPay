import { FAQType } from "@/common/modules/FAQ";

export default {
  kicker: "Frequently Asked Questions",
  title: "Everything You Need to Know About AURAS Wallet",
  description:
    "Get answers to common questions about AURAS Wallet and private key storage.",
  faqs: [
    {
      question: "What is AURAS Wallet?",
      answer:
        "AURAS Wallet is a self-custodial software wallet designed for the storage of virtual assets. Users retain full control over their private keys at all times.",
    },
    {
      question: "Who controls the private keys?",
      answer:
        "Private keys are controlled exclusively by the user. AURAS does not access, store, manage, or recover private keys under any circumstances.",
    },
    {
      question: "Where are private keys stored?",
      answer:
        "Users decide how and where their private keys are stored. AURAS does not impose or manage any specific storage method.",
    },
    {
      question: "Does AURAS Wallet hold or store user assets?",
      answer:
        "No. AURAS Wallet does not hold, custody, or store virtual assets on behalf of users. The wallet operates strictly as a non-custodial software application.",
    },
    {
      question: "Does AURAS Wallet provide financial or payment services?",
      answer:
        "No. AURAS Wallet does not provide payment processing, transfer, settlement, banking, or financial services.",
    },
    {
      question: "Is user verification or account registration required?",
      answer:
        "No. AURAS Wallet does not require users to create accounts or submit personal information in order to use the software.",
    },
    {
      question: "Who is responsible for key security?",
      answer:
        "Users are solely responsible for the storage, security, and backup of their private keys. AURAS does not have the ability to recover lost keys.",
    },
  ],
} as FAQType;
