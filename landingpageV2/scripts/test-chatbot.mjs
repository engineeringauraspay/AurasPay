import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Load knowledge base ───────────────────────────────────────────────────────
const kb = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/data/knowledge-base.json"), "utf-8")
);

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function retrieveContext(query, topK = 5) {
  const embRes = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: query,
  });
  const qEmb = embRes.data[0].embedding;
  return kb
    .map((c) => ({ ...c, score: cosineSimilarity(qEmb, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((c) => `### ${c.title}\n${c.text}`)
    .join("\n\n");
}

const SYSTEM = `You are the AURAS Pay assistant. Answer questions about AURAS Pay using ONLY the provided context. Be concise (max 3 sentences). If the answer is not in the context, say "I don't have that information."`;

async function ask(question) {
  const context = await retrieveContext(question);
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: `${SYSTEM}\n\n## Context\n${context}` },
      { role: "user", content: question },
    ],
    max_tokens: 200,
    temperature: 0.3,
  });
  return { answer: res.choices[0].message.content.trim(), context };
}

// ── 20 test questions with expected answers from knowledge base ───────────────
const TESTS = [
  {
    q: "What is AURAS Pay?",
    expect: "non-custodial payment infrastructure",
  },
  {
    q: "Does AURAS Pay hold customer funds?",
    expect: "No / non-custodial / direct wallet-to-wallet",
  },
  {
    q: "What blockchain networks does AURAS Pay support?",
    expect: "Solana, Ethereum, Bitcoin, BNB, TRON",
  },
  {
    q: "What cryptocurrencies can I accept?",
    expect: "SOL, ETH, BTC, USDC, USDT, TRX, BNB",
  },
  {
    q: "How much does AURAS Pay cost per month?",
    expect: "$0, free, no monthly fee",
  },
  {
    q: "What is AURAS Pay's transaction fee?",
    expect: "1%",
  },
  {
    q: "Are there any hidden fees or monthly subscriptions?",
    expect: "no, none, 1%",
  },
  {
    q: "How do I create a QR payment?",
    expect: "dashboard / amount / network / currency",
  },
  {
    q: "What wallets are compatible with QR payments?",
    expect: "Phantom, MetaMask, Trust Wallet",
  },
  {
    q: "What is automatically included in every invoice?",
    expect: "business name / branded / transaction hash / blockchain",
  },
  {
    q: "What is the API rate limit?",
    expect: "100 requests / 15 minutes",
  },
  {
    q: "What is the base URL for the AURAS Pay API?",
    expect: "auraspay.com/api/v1",
  },
  {
    q: "How do I authenticate with the AURAS Pay API?",
    expect: "Bearer token / X-API-Key",
  },
  {
    q: "What fiat currencies are supported for auto-conversion?",
    expect: "USD, EUR, GBP, AED",
  },
  {
    q: "How do I get started with AURAS Pay?",
    expect: "register / create account / email verification",
  },
  {
    q: "What industries does AURAS Pay serve?",
    expect: "E-Commerce, Retail, Hospitality, Digital Services",
  },
  {
    q: "How are webhook signatures verified?",
    expect: "HMAC-SHA256",
  },
  {
    q: "What does a watermark on an invoice mean?",
    expect: "unpaid / not paid / pending",
  },
  {
    q: "Can I use AURAS Pay for in-person payments?",
    expect: "POS / in-person / QR / retail",
  },
  {
    q: "If I process $10,000 in payments, how much does AURAS Pay take?",
    expect: "100, 1%",
  },
];

// ── Run tests ─────────────────────────────────────────────────────────────────
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";

console.log(`\n${BOLD}╔══════════════════════════════════════════════════════════════╗`);
console.log(`║           AURAS PAY CHATBOT — 20-QUESTION TEST SUITE          ║`);
console.log(`╚══════════════════════════════════════════════════════════════╝${RESET}\n`);

let pass = 0;
let fail = 0;

for (let i = 0; i < TESTS.length; i++) {
  const { q, expect } = TESTS[i];
  const num = String(i + 1).padStart(2, "0");

  try {
    const { answer } = await ask(q);

    // Split by "/" or "," — any single keyword match = pass
    const keywords = expect
      .split(/[\/,]/)
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
    const answerLower = answer.toLowerCase();
    const matched = keywords.some((kw) => answerLower.includes(kw));

    if (matched) {
      pass++;
      console.log(`${GREEN}${BOLD}[PASS]${RESET} Q${num}: ${CYAN}${q}${RESET}`);
      console.log(`       ${GREEN}→ ${answer}${RESET}`);
    } else {
      fail++;
      console.log(`${RED}${BOLD}[FAIL]${RESET} Q${num}: ${CYAN}${q}${RESET}`);
      console.log(`       ${RED}→ ${answer}${RESET}`);
      console.log(`       ${YELLOW}Expected to mention: "${expect}"${RESET}`);
    }

    console.log();
  } catch (err) {
    fail++;
    console.log(`${RED}${BOLD}[ERR ]${RESET} Q${num}: ${q}`);
    console.log(`       Error: ${err.message}\n`);
  }
}

// ── Summary ───────────────────────────────────────────────────────────────────
const pct = Math.round((pass / TESTS.length) * 100);
console.log(`${BOLD}═══════════════════════════════════════`);
console.log(`RESULTS: ${pass}/${TESTS.length} passed (${pct}% accuracy)`);
if (pct === 100) console.log(`${GREEN}${BOLD}✓ Perfect score!${RESET}`);
else if (pct >= 80) console.log(`${GREEN}${BOLD}✓ Good performance${RESET}`);
else if (pct >= 60) console.log(`${YELLOW}${BOLD}⚠ Needs improvement${RESET}`);
else console.log(`${RED}${BOLD}✗ Poor performance — review knowledge base${RESET}`);
console.log(`═══════════════════════════════════════${RESET}\n`);
