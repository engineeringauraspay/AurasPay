import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

// ── OpenAI client ─────────────────────────────────────────────────────────────
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Text extraction helpers ───────────────────────────────────────────────────

function extractTextFromYamlValue(val) {
  if (typeof val === "string") return val.trim();
  if (Array.isArray(val)) return val.map(extractTextFromYamlValue).join(" ");
  if (val && typeof val === "object") {
    return Object.values(val).map(extractTextFromYamlValue).join(" ");
  }
  return String(val ?? "");
}

function parseMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");

  // Split frontmatter and body
  const fmMatch = raw.match(/^---\s*([\s\S]*?)\s*---/);
  const body = raw.replace(/^---[\s\S]*?---/, "").trim();

  let frontmatterText = "";
  if (fmMatch) {
    // Simple YAML-like extraction: grab all string values
    const yamlLines = fmMatch[1].split("\n");
    const textParts = [];
    for (const line of yamlLines) {
      const match = line.match(/:\s*["']?(.+?)["']?\s*$/);
      if (match) {
        const val = match[1].trim();
        if (val && val !== "true" && val !== "false" && !val.startsWith("/")) {
          textParts.push(val);
        }
      }
    }
    frontmatterText = textParts.join(" ");
  }

  // Remove markdown syntax from body
  const cleanBody = body
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/>\s+/g, "")
    .replace(/[-*+]\s+/g, "")
    .trim();

  return [frontmatterText, cleanBody].filter(Boolean).join("\n");
}

// ── Content sources ───────────────────────────────────────────────────────────

const STRUCTURED_KNOWLEDGE = [
  {
    title: "About AURAS Pay",
    source: "homepage",
    content: `AURAS Pay is a non-custodial payment infrastructure that helps businesses accept digital asset payments through direct wallet-to-wallet settlement.
Global digital asset ownership reached 562 million users in 2024. Stablecoin volume grew 58% and transactions grew 35% over the last 12 months.
AURAS Pay supports E-Commerce, Retail & POS, Hospitality, and Digital Services. It provides payment links, QR payments, merchant dashboard tools, and support for online and in-person payment acceptance.
AURAS Pay does NOT hold customer funds — it is a non-custodial solution where payments settle directly between wallets.`,
  },
  {
    title: "Supported Blockchains and Currencies",
    source: "networks",
    content: `AURAS Pay supports 5 blockchain networks: Solana, Ethereum, Bitcoin, BNB Smart Chain, and TRON.
Supported cryptocurrencies: SOL, ETH, BTC, USDC, USDT, TRX, BNB.
Fiat conversion is available in: USD, EUR, GBP, AED, JPY, CAD, AUD, SGD, INR — powered by live CoinGecko prices.
Compatible wallets: Phantom (Solana), MetaMask (Ethereum/BNB), Trust Wallet, Exodus, WalletConnect, and all major mobile wallets.`,
  },
  {
    title: "QR Payments",
    source: "qr-payments",
    content: `AURAS Pay QR Payments allow merchants to create a payment in seconds, share a QR code, and receive funds directly to their wallet — no POS hardware, no card terminals, no processing delays.
Works across 5 networks: Solana, Ethereum, Bitcoin, BNB Smart Chain, TRON.
Features: Instant QR generation (under 1 second), scan with any major wallet (Phantom, MetaMask, Trust Wallet, Exodus), shareable payment link via WhatsApp/email/invoice/website, auto-confirms on-chain, desktop wallet connect support for Ethereum.
Every QR code is embedded in the PDF invoice. Label & message fields allow payment tracking.
Use cases: in-store payments, online checkout, social commerce, event ticketing, invoicing, API integration.`,
  },
  {
    title: "Smart Invoicing",
    source: "invoicing",
    content: `Every payment on AURAS Pay automatically generates a professional branded PDF invoice — no manual work required.
Invoice features: merchant-branded (your business name, logo, address, tax number), auto-generated instantly when payment link is created, download-ready PDF, blockchain transaction hash embedded as tamper-proof proof of payment, QR code for customers to pay from the invoice directly, live payment status (PAID, PENDING, EXPIRED, FAILED), multi-chain support, watermark on unpaid invoices.
Your business identity (name, legal trade name, address, mobile, email, tax number) is pulled from your account settings automatically.
Tax-ready format includes VAT/GST tax registration number for compliance.`,
  },
  {
    title: "Merchant Dashboard",
    source: "dashboard",
    content: `The AURAS Pay merchant dashboard provides: payment link creation and management, transaction history, real-time analytics, wallet management for multiple networks, API key management, account settings and profile configuration, subscription plan management, POS (Point of Sale) tools, and plugin/integration management.
Merchants can create payment links by selecting network, currency, fiat amount (auto-converts to crypto), and wallet address. Payment links generate QR codes automatically.
Dashboard features statistics: total links created, completed payments, pending payments, total volume.
Multi-language support with locale-based routing.`,
  },
  {
    title: "How It Works",
    source: "how-it-works",
    content: `AURAS Pay payment flow:
1. Merchant creates a payment link or QR code in the dashboard by entering amount, selecting network/currency, and optionally adding a label.
2. Merchant shares the payment link or QR code with the customer via any channel (email, WhatsApp, website, in-person).
3. Customer scans the QR code or opens the payment link, connects their wallet, and confirms the transaction on-chain.
4. Payment settles directly to the merchant's wallet — no intermediary holds funds.
5. Dashboard updates automatically with payment status. PDF invoice is generated instantly.`,
  },
  {
    title: "Pricing — 1% Per Payment, No Monthly Fee",
    source: "pricing-v1",
    content: `AURAS Pay pricing is simple: 1% per completed payment. That is the ONLY fee. There are NO monthly fees, NO subscription plans, NO setup fees, NO API fees, NO credit packs, and NO contracts.
How it works: when a customer pays you, the AURAS Pay smart contract atomically splits the payment on-chain — 99% goes directly to your wallet instantly, 1% goes to AURAS Pay. It happens in the same transaction. You never hold the 1% and send it separately.
Everything is included for free: unlimited payment links, QR codes, all 5 blockchain networks (Solana, Ethereum, Bitcoin, BNB Smart Chain, TRON), all currencies (SOL, ETH, BTC, BNB, TRX, USDC, USDT), smart invoicing, merchant dashboard & analytics, full REST API + webhooks, POS mode, multi-wallet management, and email support.
If no payment completes, you pay nothing. Creating links, generating QR codes, and using the dashboard are always free.
The 1% split is hardcoded into the AURAS Pay smart contract, publicly deployed on-chain and verifiable. AURAS Pay cannot hold your funds or take more than 1%.`,
  },
  {
    title: "Pricing FAQ",
    source: "pricing-v1-faq",
    content: `Q: Is there really no monthly fee? A: Correct. You pay nothing monthly or annually. Only 1% when a customer pays you, deducted automatically on-chain.
Q: How does the 1% get taken? A: The smart contract splits it atomically — 99% to your wallet, 1% to the platform — in one on-chain transaction.
Q: Is the API free? A: Yes. Every account gets full REST API access and webhooks at no extra charge. You only pay 1% on completed payments.
Q: What if no one pays? A: You pay nothing. The 1% only applies when a payment is successfully completed on-chain.
Q: Are there hidden fees? A: No. The only fee is 1% per completed payment. Blockchain gas fees are negligible (under $0.001 on Solana) and are not AURAS Pay fees.
Q: Is there a limit on payment links? A: No limits. Unlimited payment links, QR codes, and API calls.
Q: Can I cancel? A: Nothing to cancel. No subscription, no notice required, no penalty.
Q: Does 1% apply to all networks? A: Yes — Solana, Ethereum, Bitcoin, BNB Smart Chain, and TRON all use the same 1% model.`,
  },
  {
    title: "API Documentation",
    source: "api-docs",
    content: `AURAS Pay REST API base URL: https://auraspay.com/api/v1
Authentication: Bearer token (Authorization: Bearer YOUR_TOKEN) or X-API-Key header.
Rate limits: 100 requests per 15-minute window.

API Endpoints:
POST /payments/create — Create a new payment link. Required fields: amount, currency, network, wallet_address.
GET /payments/{id} — Get a specific payment link by ID.
GET /payments — List all payment links with pagination.
POST /payments/verify — Verify a payment transaction.
GET /account — Get merchant account info.
GET /tokens — Get list of supported tokens per network.

Webhooks: AURAS Pay sends webhook events to your configured URL on payment status changes (COMPLETED, FAILED, EXPIRED). Verify webhook signatures using HMAC-SHA256 with your webhook secret.
Error codes: 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 429 (Rate Limit), 500 (Server Error).

Frontend integration: iframe embed, React component, React Native, Flutter, Swift (iOS).`,
  },
  {
    title: "Webhooks and Signature Verification",
    source: "api-webhooks",
    content: `AURAS Pay webhook verification: All webhook payloads are signed using HMAC-SHA256. To verify a webhook, compute HMAC-SHA256 of the raw request body using your webhook secret and compare it to the X-Signature header sent with the request.
Webhook events are triggered on payment status changes: COMPLETED, FAILED, EXPIRED.
Configure your webhook URL in the merchant dashboard settings. Always verify the HMAC-SHA256 signature before processing any webhook to prevent spoofed requests.`,
  },
  {
    title: "Point of Sale (POS)",
    source: "pos",
    content: `AURAS Pay POS (Point of Sale) enables in-person crypto payment acceptance.
Features: mobile-friendly interface, QR code display for in-store checkout, supports all 5 networks and currencies, no POS hardware required, instant payment confirmation.
Ideal for: retail stores, restaurants, hospitality, events, markets.`,
  },
  {
    title: "Plugins and Integrations",
    source: "plugins",
    content: `AURAS Pay offers third-party integrations and plugins. WordPress/WooCommerce integration available. More integrations coming soon.
Merchants can also integrate via the REST API for custom builds.`,
  },
  {
    title: "Security and Non-Custodial Architecture",
    source: "security",
    content: `AURAS Pay is non-custodial — funds never pass through AURAS Pay servers. Payments go directly from customer wallet to merchant wallet on the blockchain.
Security features: API key authentication, webhook signature verification (HMAC-SHA256), SSL/TLS encryption, data security and compliance.
Merchants own their private keys and wallets at all times.`,
  },
  {
    title: "Getting Started / Registration",
    source: "register",
    content: `To get started with AURAS Pay:
1. Create a merchant account at /register with your email and password (8+ chars, uppercase, lowercase, number required).
2. Verify your email with a 6-digit OTP code.
3. Complete onboarding: fill in business details (business name, address, tax number for invoicing).
4. Connect your crypto wallet for the networks you want to accept.
5. Create your first payment link or QR code from the dashboard.
Registration is free. No credit card required to start.`,
  },
  {
    title: "Contact and Support",
    source: "contact",
    content: `Contact AURAS Pay through the /contact page.
Fill in the contact form with your name, email, and message.
Newsletter signup available for updates on crypto payments and blockchain innovations.
Support is also available through the Help section in the merchant dashboard (/dashboard/help).`,
  },
  {
    title: "FAQs",
    source: "faqs",
    content: `Q: What is Auras Pay? A: Auras Pay is a non-custodial payment infrastructure that helps businesses accept digital asset payments through direct wallet-to-wallet settlement.
Q: How does Auras Pay work? A: Merchants connect wallets, create payment links or QR checkouts, and accept digital asset payments without transferring custody of customer funds to the platform.
Q: Does Auras Pay hold customer funds? A: No. Auras Pay is non-custodial — payments settle directly between wallets.
Q: What payment tools does Auras Pay provide? A: Payment links, QR payments, merchant dashboard tools, online and in-person payment acceptance.
Q: How do I get started? A: Create a merchant account, complete email verification, connect your wallet, and enable payment tools.`,
  },
  {
    title: "About the Company",
    source: "about",
    content: `AURAS Pay is built on values of Innovation, Integrity, Collaboration, Customer-Centricity, Sustainability, and Excellence.
Mission: Enable businesses globally to accept digital asset payments through secure, non-custodial infrastructure.
The platform serves businesses ranging from small startups to large enterprises across E-Commerce, Retail, Hospitality, and Digital Services.`,
  },
];

// ── Chunk text ────────────────────────────────────────────────────────────────

function chunkText(text, maxChars = 800) {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).length > maxChars && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? current + " " + sentence : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

// ── Build knowledge base ──────────────────────────────────────────────────────

async function buildKnowledgeBase() {
  const contentDir = path.join(ROOT, "src/content");
  const docs = [];

  // Add structured knowledge
  for (const item of STRUCTURED_KNOWLEDGE) {
    docs.push({ title: item.title, source: item.source, text: item.content });
  }

  // Add content from all markdown files
  const mdFiles = [];
  function walkDir(dir) {
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (fs.statSync(full).isDirectory()) walkDir(full);
      else if (entry.endsWith(".md")) mdFiles.push(full);
    }
  }
  walkDir(contentDir);

  for (const file of mdFiles) {
    const rel = path.relative(contentDir, file);
    const text = parseMarkdownFile(file);
    if (text.length > 100) {
      const title = rel.replace(/[-/_]/g, " ").replace(".md", "").trim();
      docs.push({ title, source: rel, text });
    }
  }

  // Chunk all docs
  const chunks = [];
  for (const doc of docs) {
    const parts = chunkText(doc.text, 800);
    for (const part of parts) {
      if (part.length > 50) {
        chunks.push({ title: doc.title, source: doc.source, text: part });
      }
    }
  }

  console.log(`Building embeddings for ${chunks.length} chunks...`);

  // Generate embeddings in batches
  const BATCH_SIZE = 20;
  const results = [];

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const inputs = batch.map((c) => c.text);

    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: inputs,
    });

    for (let j = 0; j < batch.length; j++) {
      results.push({
        title: batch[j].title,
        source: batch[j].source,
        text: batch[j].text,
        embedding: response.data[j].embedding,
      });
    }

    console.log(`  Processed ${Math.min(i + BATCH_SIZE, chunks.length)}/${chunks.length} chunks`);
  }

  const outDir = path.join(ROOT, "src/data");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "knowledge-base.json"),
    JSON.stringify(results, null, 2)
  );

  console.log(`\nKnowledge base built: ${results.length} chunks saved to src/data/knowledge-base.json`);
}

buildKnowledgeBase().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
