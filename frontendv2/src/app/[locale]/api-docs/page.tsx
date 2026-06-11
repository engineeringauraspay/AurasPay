"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authAPI } from "@/services/api";
import {
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Code,
  Shield,
  Zap,
  Globe,
  AlertCircle,
} from "lucide-react";

// ─── Code block ───────────────────────────────────────────────────────────────

function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <button onClick={copy} className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 text-white rounded-md transition-colors ${className}`}>
      {copied ? <><Check className="w-4 h-4 text-green-400" />Copied!</> : <><Copy className="w-4 h-4" />Copy</>}
    </button>
  );
}

function CodeBlock({ children, language = "bash", copyText, copyLabel }: { children: React.ReactNode; language?: string; copyText?: string; copyLabel?: string }) {
  return (
    <div className="relative bg-gray-900 rounded-lg p-4 overflow-x-auto">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-gray-400 uppercase tracking-wide">{language}</span>
        {copyText && copyLabel && <CopyButton text={copyText} label={copyLabel} />}
      </div>
      <pre className="text-green-400 text-sm"><code>{children}</code></pre>
    </div>
  );
}

const SECTIONS = [
  { id: "overview", title: "Overview", icon: BookOpen },
  { id: "authentication", title: "Authentication", icon: Shield },
  { id: "endpoints", title: "Endpoints", icon: Globe },
  { id: "webhooks", title: "Webhooks", icon: Zap },
  { id: "ecommerce-guide", title: "E-commerce Guide", icon: Code },
  { id: "merchant-integration", title: "Merchant Integration", icon: Code },
  { id: "webview-integration", title: "WebView Integration", icon: Code },
  { id: "examples", title: "Examples", icon: Code },
];

export default function ApiDocsPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const [apiKey, setApiKey] = useState("");
  const [isLoadingApiKey, setIsLoadingApiKey] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const fetchKey = async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (token) {
        setIsLoggedIn(true);
        try {
          const res = await authAPI.getApiKeyInfo();
          if (res.data?.data?.hasApiKey) setApiKey(res.data.data.apiKeyMasked);
        } catch {}
      }
      setIsLoadingApiKey(false);
    };
    fetchKey();
  }, []);

  const BASE_URL = typeof window !== "undefined" ? `${window.location.origin}/api` : "https://auraspay.com/api";
  const KEY = apiKey || "YOUR_API_KEY";

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full border border-blue-500/30 mb-6">
            <BookOpen className="w-6 h-6 text-blue-400" />
            <span className="text-blue-400 font-medium">API Documentation</span>
          </div>
          <h1 className="text-4xl font-bold text-[var(--color-text-primary)] mb-4">AURAS Pay API</h1>
          <p className="text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto">
            Comprehensive guide to integrating multi-chain payment processing into your applications
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">Quick Navigation</h3>
              <nav className="space-y-2">
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeSection === s.id
                        ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]"
                    }`}
                  >
                    <s.icon className="w-4 h-4" />
                    {s.title}
                  </button>
                ))}
              </nav>

              <div className="mt-8 p-4 bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg border border-green-500/30">
                <h4 className="text-green-400 font-medium mb-2">Your API Key</h4>
                {isLoggedIn ? (
                  <>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-gray-300 bg-gray-800 px-2 py-1 rounded flex-1 truncate">
                        {isLoadingApiKey ? "Loading..." : (apiKey || "No API key found")}
                      </code>
                      {apiKey && !isLoadingApiKey && <CopyButton text={apiKey} label="api-key" className="text-xs px-2 py-1" />}
                    </div>
                    {!apiKey && !isLoadingApiKey && (
                      <p className="text-yellow-400 text-xs mt-2">
                        Generate an API key in the <Link href="/dashboard/settings" className="underline">Settings page</Link>
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-3">Sign up to get your API key</p>
                    <div className="flex gap-2 justify-center">
                      <Link href="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">Sign Up</Link>
                      <Link href="/login" className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-600">Login</Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-8">

            {/* ── Overview ─────────────────────────────────────── */}
            {activeSection === "overview" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <BookOpen className="w-6 h-6 text-blue-400" />Overview
                </h2>
                <p className="text-[var(--color-text-secondary)] text-lg leading-relaxed mb-6">
                  AURAS Pay is a powerful multi-chain payment processing API that allows merchants to create payment links,
                  process transactions, and manage payments seamlessly. Our API supports SOL, USDC, USDT, BTC, ETH, TRX, and BNB
                  across Solana, Ethereum, Bitcoin, TRON, and BNB Smart Chain — with automatic QR code generation for easy mobile payments.
                </p>
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30">
                    <h3 className="text-lg font-semibold text-blue-400 mb-3">Base URL</h3>
                    <CodeBlock language="url" copyText={BASE_URL} copyLabel="base-url">{BASE_URL}</CodeBlock>
                  </div>
                  <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30">
                    <h3 className="text-lg font-semibold text-green-400 mb-3">Rate Limit</h3>
                    <div className="text-[var(--color-text-secondary)]">
                      <div className="flex justify-between"><span>Requests:</span><span className="text-green-400">100/15min</span></div>
                      <div className="flex justify-between"><span>Method:</span><span className="text-green-400">Per IP</span></div>
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">API Features</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    "Create payment links across 5 blockchains",
                    "Real-time payment verification",
                    "Webhook notifications for all payment events",
                    "Automatic payment expiration management",
                    "QR code generation for mobile payments",
                    "Support for SOL, USDC, USDT, BTC, ETH, TRX, and BNB",
                    "Webhook notifications with HMAC-SHA256 verification",
                    "Rate limiting and security features",
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-3 text-[var(--color-text-secondary)]">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0" />{f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Authentication ────────────────────────────────── */}
            {activeSection === "authentication" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Shield className="w-6 h-6 text-green-400" />Authentication
                </h2>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">API Key Authentication</h3>
                    <p className="text-[var(--color-text-secondary)] mb-6">You can authenticate using your API key in two ways:</p>
                    <div className="grid lg:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-lg font-medium text-blue-400 mb-3">Option A: Authorization Bearer Header</h4>
                        <CodeBlock language="bash" copyText={`curl -X POST ${BASE_URL}/v1/payment-links \\\n  -H "Authorization: Bearer ${KEY}" \\\n  -H "Content-Type: application/json"`} copyLabel="bearer-auth">
{`curl -X POST ${BASE_URL}/v1/payment-links \\
  -H "Authorization: Bearer ${KEY}" \\
  -H "Content-Type: application/json"`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h4 className="text-lg font-medium text-purple-400 mb-3">Option B: X-API-Key Header</h4>
                        <CodeBlock language="bash" copyText={`curl -X POST ${BASE_URL}/v1/payment-links \\\n  -H "X-API-Key: ${KEY}" \\\n  -H "Content-Type: application/json"`} copyLabel="x-api-key">
{`curl -X POST ${BASE_URL}/v1/payment-links \\
  -H "X-API-Key: ${KEY}" \\
  -H "Content-Type: application/json"`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-red-600/20 to-orange-600/20 rounded-lg p-6 border border-red-500/30">
                    <h4 className="text-red-400 font-medium mb-3">🔒 Security Best Practices</h4>
                    <div className="space-y-3 text-[var(--color-text-secondary)]">
                      {[
                        ["Never expose API keys", "in frontend code - always use backend endpoints"],
                        ["Always verify webhooks", "using signature verification"],
                        ["Implement rate limiting", "on your payment endpoints"],
                        ["Use HTTPS", "for all payment-related endpoints"],
                      ].map(([bold, rest]) => (
                        <div key={bold} className="flex items-start gap-3">
                          <Shield className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                          <div><span className="font-medium">{bold}</span> {rest}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Error Responses</h3>
                    <div className="space-y-4">
                      {[
                        ["400 — Validation Error", `{\n  "success": false,\n  "error": "Validation failed",\n  "details": [\n    { "msg": "Label is required", "param": "label" }\n  ]\n}`],
                        ["401 — Unauthorized", `{ "success": false, "error": "Invalid or missing API key" }`],
                        ["404 — Not Found", `{ "success": false, "error": "Payment link not found" }`],
                        ["429 — Rate Limited", `{ "success": false, "error": "Too many requests, please try again later" }`],
                      ].map(([title, code]) => (
                        <div key={title}>
                          <h5 className="font-medium text-[var(--color-text-primary)] mb-2">{title}</h5>
                          <CodeBlock language="json">{code}</CodeBlock>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Endpoints ─────────────────────────────────────── */}
            {activeSection === "endpoints" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Globe className="w-6 h-6 text-purple-400" />API Endpoints
                </h2>
                <div className="space-y-8">
                  {/* Create Payment Link */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded">POST</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">Create Payment Link</h4>
                    <p className="text-[var(--color-text-secondary)] mb-4">Create a new payment link on any supported network.</p>
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium text-[var(--color-text-primary)] mb-2">Request Body:</h5>
                        <CodeBlock language="json" copyText={`{\n  "amount": 0.003,\n  "currency": "ETH",\n  "network": "ethereum",\n  "label": "Order #1042",\n  "message": "Thank you for your purchase!",\n  "fiatAmount": 10.00,\n  "fiatCurrency": "USD",\n  "webhookUrl": "https://your-domain.com/webhook"\n}`} copyLabel="create-payment-request">
{`{
  "amount": 0.003,
  "currency": "ETH",
  "network": "ethereum",
  "label": "Order #1042",
  "message": "Thank you for your purchase!",
  "fiatAmount": 10.00,
  "fiatCurrency": "USD",
  "webhookUrl": "https://your-domain.com/webhook"
}`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-[var(--color-text-primary)] mb-2">Parameters:</h5>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-[var(--color-text-secondary)]">
                            <thead>
                              <tr className="border-b border-[var(--color-border-primary)]">
                                <th className="text-left py-2 text-blue-400">Parameter</th>
                                <th className="text-left py-2 text-blue-400">Type</th>
                                <th className="text-left py-2 text-blue-400">Req</th>
                                <th className="text-left py-2 text-blue-400">Description</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[
                                ["amount", "number", "*", "Crypto amount (min: 0.000000001). Auto-calculated if fiatAmount is provided."],
                                ["currency", "string", "❌", `"SOL", "USDC", "USDT", "ETH", "BTC", "TRX", or "BNB" (default: "SOL")`],
                                ["network", "string", "❌", `"solana", "ethereum", "bitcoin", "tron", or "bnb" — auto-detected from currency if omitted.`],
                                ["label", "string", "✅", "Payment description shown to customer (max: 100 chars)"],
                                ["fiatAmount", "number", "*", "Fiat amount (e.g. 10.00). Auto-converts to crypto using live market price."],
                                ["fiatCurrency", "string", "❌", "USD, EUR, GBP, AED, JPY, CAD, AUD, SGD, INR (default: \"USD\")"],
                                ["message", "string", "❌", "Additional message for the customer (max: 200 chars)"],
                                ["reference", "string", "❌", "Your internal order/transaction ID (max: 100 chars)"],
                                ["walletAddress", "string", "❌", "Override your default wallet address for this payment"],
                                ["webhookUrl", "string", "❌", "URL to receive payment status webhooks (HTTPS strongly recommended)"],
                              ].map(([param, type, req, desc]) => (
                                <tr key={param} className="border-b border-[var(--color-border-primary)]">
                                  <td className="py-2 font-mono text-purple-400">{param}</td>
                                  <td className="py-2">{type}</td>
                                  <td className="py-2 text-yellow-400">{req}</td>
                                  <td className="py-2">{desc}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3 text-sm text-blue-300">
                        <span className="text-yellow-400 font-bold">* </span>
                        Either <code className="text-purple-400">amount</code> or <code className="text-purple-400">fiatAmount</code> is required — but not both.
                      </div>
                      <div>
                        <h5 className="font-medium text-[var(--color-text-primary)] mb-2">Success Response:</h5>
                        <CodeBlock language="json">
{`{
  "success": true,
  "message": "Payment link created successfully",
  "data": {
    "id": "5032daff-7f88-491f-...",
    "publicId": "pay_8305JV0mH3uMXihd8eJRXg",
    "amount": 0.003,
    "currency": "ETH",
    "network": "ethereum",
    "label": "Order #1042",
    "status": "PENDING",
    "qrCodeData": "data:image/png;base64,...",
    "publicUrl": "https://auraspay.com/pay/pay_8305JV0mH3uMXihd8eJRXg",
    "recipientWallet": "0xYourWalletAddress",
    "createdAt": "2025-01-01T12:00:00.000Z"
  }
}`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>

                  {/* Get Payment */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links/:id</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">Get Payment Details</h4>
                    <p className="text-[var(--color-text-secondary)] mb-4">Retrieve details of a specific payment. The <code className="text-purple-400">:id</code> must be the UUID <code className="text-purple-400">id</code> field from the create response — not the <code className="text-purple-400">publicId</code> (pay_xxx).</p>
                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "id": "5032daff-7f88-491f-...",
    "publicId": "pay_xxxxxxxxxxxx",
    "amount": 0.003,
    "currency": "ETH",
    "status": "PENDING",
    "transactionHash": null,
    "webhookUrl": "https://your-domain.com/webhook",
    "reference": "order-1042",
    "publicUrl": "https://auraspay.com/pay/pay_xxxxxxxxxxxx",
    "createdAt": "2025-01-01T12:00:00.000Z"
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* List Payments */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">List Payment Links</h4>
                    <p className="text-[var(--color-text-secondary)] mb-4">Retrieve all your payment links with optional filtering.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-[var(--color-text-secondary)]">
                        <thead>
                          <tr className="border-b border-[var(--color-border-primary)]">
                            <th className="text-left py-2 text-blue-400">Parameter</th>
                            <th className="text-left py-2 text-blue-400">Type</th>
                            <th className="text-left py-2 text-blue-400">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            ["page", "number", "Page number (default: 1)"],
                            ["limit", "number", "Items per page (default: 10)"],
                            ["status", "string", "Filter by PENDING, COMPLETED, EXPIRED, or FAILED"],
                            ["reference", "string", "Filter by your reference/order ID"],
                            ["from_date", "string", "ISO date filter start (e.g. 2025-01-01)"],
                            ["to_date", "string", "ISO date filter end"],
                          ].map(([p, t, d]) => (
                            <tr key={p} className="border-b border-[var(--color-border-primary)]">
                              <td className="py-2 font-mono text-purple-400">{p}</td>
                              <td className="py-2">{t}</td>
                              <td className="py-2">{d}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Verify Payment */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded">POST</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links/:id/verify</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">Verify Payment</h4>
                    <p className="text-[var(--color-text-secondary)] mb-4">Trigger an on-demand blockchain check for a pending payment.</p>
                    <CodeBlock language="json">
{`{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "id": "5032daff-7f88-491f-...",
    "status": "COMPLETED",
    "transactionSignature": "5KqF8h9vN2mP3xT7...",
    "verifiedAt": "2025-01-01T12:05:00.000Z"
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* Get Account */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/account</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">Get Account Info</h4>
                    <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-3 mb-3 text-sm text-yellow-200">
                      <strong>Note:</strong> The <code className="text-purple-400">account</code> object uses <strong>snake_case</strong> field names. Only payment objects are camelCase.
                    </div>
                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "account": {
      "id": "user-uuid",
      "email": "merchant@example.com",
      "wallet_address": "YourSolanaWallet",
      "transaction_credits": 850,
      "status": "ACTIVE"
    },
    "usage": {
      "totalPayments": 120,
      "completedPayments": 108,
      "creditsRemaining": 850
    }
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* Supported Tokens */}
                  <div className="border border-[var(--color-border-primary)] rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/supported-tokens</code>
                    </div>
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">Get Supported Tokens</h4>
                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "networks": {
      "solana":   { "name": "Solana",          "tokens": ["SOL", "USDC", "USDT"] },
      "ethereum": { "name": "Ethereum",         "tokens": ["ETH", "USDC", "USDT"] },
      "bitcoin":  { "name": "Bitcoin",          "tokens": ["BTC"] },
      "tron":     { "name": "Tron",             "tokens": ["TRX", "USDT"] },
      "bnb":      { "name": "BNB Smart Chain",  "tokens": ["BNB", "USDC", "USDT"] }
    }
  }
}`}
                    </CodeBlock>
                  </div>
                </div>
              </div>
            )}

            {/* ── Webhooks ──────────────────────────────────────── */}
            {activeSection === "webhooks" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Zap className="w-6 h-6 text-yellow-400" />Webhooks
                </h2>
                <div className="space-y-8">
                  <p className="text-[var(--color-text-secondary)] text-lg mb-4">
                    Webhooks allow you to receive real-time notifications about payment events.
                    When a payment status changes, AURAS Pay sends an HTTP POST request to your webhook URL with event details.
                  </p>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Getting Started</h3>
                    <div className="space-y-4">
                      {[
                        ["1", "Get Your Webhook Secret", "Go to Settings → API Integration and generate your webhook secret."],
                        ["2", "Create Webhook Endpoint", "Set up an HTTPS endpoint on your server to receive webhook POST requests."],
                        ["3", "Include webhookUrl in Payments", "Add webhookUrl parameter when creating payment links via API."],
                      ].map(([num, title, desc]) => (
                        <div key={num} className="bg-[var(--color-bg-secondary)] rounded-lg p-4 border border-[var(--color-border-primary)]">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="bg-cyan-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">{num}</span>
                            <h4 className="text-[var(--color-text-primary)] font-semibold">{title}</h4>
                          </div>
                          <p className="text-[var(--color-text-muted)] text-sm ml-9">{desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Webhook Events</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        ["payment.created", "Payment link created", "blue"],
                        ["payment.completed", "Payment successfully completed", "green"],
                        ["payment.failed", "Payment failed", "red"],
                        ["payment.expired", "Payment expired (after 24 hours)", "orange"],
                      ].map(([event, desc, color]) => (
                        <div key={event} className="bg-[var(--color-bg-secondary)] rounded-lg p-4 border border-[var(--color-border-primary)]">
                          <div className={`text-${color}-400 font-mono text-sm mb-2`}>{event}</div>
                          <div className="text-[var(--color-text-muted)] text-sm">{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Webhook Headers</h3>
                    <div className="bg-gray-900 rounded-lg p-4 border border-[var(--color-border-primary)]">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-700">
                            <th className="text-left py-2 text-cyan-400">Header</th>
                            <th className="text-left py-2 text-cyan-400">Description</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-300">
                          {[
                            ["X-AURAS-Signature", "HMAC-SHA256 signature for verification"],
                            ["X-AURAS-Event", "Event type (e.g., payment.completed)"],
                            ["X-AURAS-Delivery", "Unique delivery ID (UUID)"],
                            ["X-AURAS-Timestamp", "ISO 8601 timestamp"],
                          ].map(([h, d]) => (
                            <tr key={h} className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">{h}</td>
                              <td className="py-2">{d}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Signature Verification</h3>
                    <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4 mb-6">
                      <div className="flex items-start gap-3">
                        <Shield className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                        <p className="text-red-200 text-sm"><strong>Always verify webhook signatures</strong> to ensure requests are from AURAS Pay and haven&apos;t been tampered with.</p>
                      </div>
                    </div>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3">Node.js Example</h4>
                    <CodeBlock language="javascript" copyText={`const crypto = require('crypto');\n\nfunction verifyWebhookSignature(payload, signature, secret) {\n  const expectedSignature = crypto\n    .createHmac('sha256', secret)\n    .update(JSON.stringify(payload))\n    .digest('hex');\n\n  const expectedHeader = \`sha256=\${expectedSignature}\`;\n\n  try {\n    return crypto.timingSafeEqual(\n      Buffer.from(signature),\n      Buffer.from(expectedHeader)\n    );\n  } catch (e) {\n    return false;\n  }\n}\n\napp.post('/api/webhooks', express.json(), (req, res) => {\n  const payload = req.body;\n  const signature = req.headers['x-auras-signature'];\n  const webhookSecret = process.env.AURAS_WEBHOOK_SECRET;\n\n  if (!verifyWebhookSignature(payload, signature, webhookSecret)) {\n    return res.status(401).send('Unauthorized');\n  }\n\n  if (payload.event_type === 'payment.completed') {\n    // Update order status\n  }\n\n  res.status(200).send('OK');\n});`} copyLabel="webhook-verify-nodejs">
{`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  const expectedHeader = \`sha256=\${expectedSignature}\`;

  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedHeader)
    );
  } catch (e) {
    return false;
  }
}

app.post('/api/webhooks', express.json(), (req, res) => {
  const payload = req.body;
  const signature = req.headers['x-auras-signature'];
  const webhookSecret = process.env.AURAS_WEBHOOK_SECRET;

  if (!verifyWebhookSignature(payload, signature, webhookSecret)) {
    return res.status(401).send('Unauthorized');
  }

  if (payload.event_type === 'payment.completed') {
    const paymentId = payload.data.payment.id;
    // Update order status
  }

  res.status(200).send('OK');
});`}
                    </CodeBlock>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3 mt-6">PHP Example</h4>
                    <CodeBlock language="php" copyText={`<?php\nfunction verifyWebhookSignature($payload, $signature, $secret) {\n    $expectedSignature = hash_hmac('sha256', json_encode($payload), $secret);\n    $expectedHeader = "sha256=" . $expectedSignature;\n    return hash_equals($expectedHeader, $signature);\n}\n\n$payload = json_decode(file_get_contents('php://input'), true);\n$signature = $_SERVER['HTTP_X_AURAS_SIGNATURE'];\n$webhookSecret = get_option('auras_webhook_secret');\n\nif (!verifyWebhookSignature($payload, $signature, $webhookSecret)) {\n    http_response_code(401);\n    exit('Unauthorized');\n}\n\nif ($payload['event_type'] === 'payment.completed') {\n    // Update order\n}\n\nhttp_response_code(200);\necho 'OK';\n?>`} copyLabel="webhook-verify-php">
{`<?php
function verifyWebhookSignature($payload, $signature, $secret) {
    $expectedSignature = hash_hmac('sha256', json_encode($payload), $secret);
    $expectedHeader = "sha256=" . $expectedSignature;
    return hash_equals($expectedHeader, $signature);
}

$payload = json_decode(file_get_contents('php://input'), true);
$signature = $_SERVER['HTTP_X_AURAS_SIGNATURE'];
$webhookSecret = get_option('auras_webhook_secret');

if (!verifyWebhookSignature($payload, $signature, $webhookSecret)) {
    http_response_code(401);
    exit('Unauthorized');
}

if ($payload['event_type'] === 'payment.completed') {
    $paymentId = $payload['data']['payment']['id'];
    // Update order
}

http_response_code(200);
echo 'OK';
?>`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Webhook Payload (payment.completed)</h3>
                    <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3 mb-4 text-sm text-blue-200">
                      <strong>Note:</strong> Webhook payloads use <strong>snake_case</strong> field names, unlike REST API responses which return camelCase.
                    </div>
                    <CodeBlock language="json">
{`{
  "event_type": "payment.completed",
  "event_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "created_at": "2025-01-01T12:05:00.000Z",
  "data": {
    "payment": {
      "id": "5032daff-7f88-491f-b3c2-0a1234567890",
      "amount": 0.1,
      "currency": "SOL",
      "label": "Premium Plan",
      "status": "COMPLETED",
      "reference": "ref_xyz789",
      "transaction_signature": "5KqF8h9vN2mP3xT7...",
      "created_at": "2025-01-01T12:00:00.000Z",
      "completed_at": "2025-01-01T12:05:00.000Z"
    },
    "user": {
      "id": "user-uuid-here",
      "email": "merchant@example.com"
    }
  }
}`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Best Practices</h3>
                    <div className="space-y-3">
                      {[
                        ["Always Verify Signatures", "Use the signature verification examples above to ensure webhooks are authentic."],
                        ["Respond Quickly", "Return HTTP 200 within 5 seconds. Process long-running tasks asynchronously."],
                        ["Handle Idempotency", "Use event_id to prevent processing duplicate webhooks."],
                        ["Use HTTPS", "Use HTTPS webhook URLs in production."],
                        ["Keep Secrets Secure", "Store your webhook secret in environment variables, never in code."],
                      ].map(([title, desc]) => (
                        <div key={title} className="bg-[var(--color-bg-secondary)] rounded-lg p-4 border border-[var(--color-border-primary)]">
                          <div className="flex items-start gap-3">
                            <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <h4 className="text-[var(--color-text-primary)] font-semibold mb-1">{title}</h4>
                              <p className="text-[var(--color-text-muted)] text-sm">{desc}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Testing Tools</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        ["webhook.site", "Get a temporary webhook URL to inspect requests", "https://webhook.site"],
                        ["ngrok", "Expose localhost to receive webhooks during development", "https://ngrok.com"],
                      ].map(([name, desc, url]) => (
                        <div key={name} className="bg-[var(--color-bg-secondary)] rounded-lg p-4 border border-[var(--color-border-primary)]">
                          <h4 className="text-[var(--color-text-primary)] font-semibold mb-2">{name}</h4>
                          <p className="text-[var(--color-text-muted)] text-sm mb-3">{desc}</p>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 text-sm inline-flex items-center gap-1">
                            {name} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── E-commerce Guide ──────────────────────────────── */}
            {activeSection === "ecommerce-guide" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-orange-400" />E-commerce Guide
                </h2>
                <div className="space-y-6">
                  <p className="text-[var(--color-text-secondary)] text-lg">
                    Integrate AURAS Pay into your e-commerce platform to accept crypto payments at checkout.
                    We have official plugins for WordPress and WooCommerce, with Shopify coming soon.
                  </p>
                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      {
                        name: "WooCommerce Plugin",
                        status: "Available",
                        desc: "Accept crypto payments in your WooCommerce store. Auto-creates payment links for orders.",
                        url: "https://wordpress.org/plugins/auras-pay-for-woocommerce/",
                        color: "green",
                      },
                      {
                        name: "WordPress Plugin",
                        status: "Available",
                        desc: "Add crypto payment buttons to any WordPress page. Supports shortcodes and Gutenberg blocks.",
                        url: "https://wordpress.org/plugins/auras-pay/",
                        color: "green",
                      },
                      {
                        name: "Shopify App",
                        status: "Coming Soon",
                        desc: "Native Shopify integration for accepting crypto payments at checkout.",
                        url: null,
                        color: "yellow",
                      },
                    ].map((plugin) => (
                      <div key={plugin.name} className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{plugin.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${plugin.status === "Available" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                            {plugin.status}
                          </span>
                        </div>
                        <p className="text-[var(--color-text-muted)] text-sm mb-4">{plugin.desc}</p>
                        {plugin.url ? (
                          <a href={plugin.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg text-sm hover:from-purple-700 hover:to-pink-700">
                            Download Plugin <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center px-4 py-2 bg-[var(--color-bg-card)] text-[var(--color-text-muted)] rounded-lg text-sm border border-[var(--color-border-primary)]">
                            Coming Soon
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg p-6 border border-green-500/30">
                    <h4 className="text-green-400 font-medium mb-3">Integration Tips</h4>
                    <div className="text-[var(--color-text-secondary)] text-sm space-y-2">
                      <div>• Use <code className="text-purple-400">reference</code> to store your order ID for easy lookup</div>
                      <div>• Use <code className="text-purple-400">fiatAmount</code> + <code className="text-purple-400">fiatCurrency</code> to show the USD/EUR price on the payment page</div>
                      <div>• Always set <code className="text-purple-400">webhookUrl</code> for automatic order fulfillment on payment</div>
                      <div>• Share <code className="text-purple-400">publicUrl</code> with your customer — it opens the branded payment page</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Merchant Integration ──────────────────────────── */}
            {activeSection === "merchant-integration" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-blue-400" />Merchant Integration Examples
                </h2>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Iframe Implementation</h3>
                    <p className="text-[var(--color-text-secondary)] mb-4">Embed payment processing directly into your website without redirecting users away from your domain.</p>
                    <CodeBlock language="html" copyText={`<iframe id="payment-iframe" src="PAYMENT_PUBLIC_URL" width="100%" height="500" frameborder="0"></iframe>\n\nwindow.addEventListener('message', function(event) {\n  if (event.data.type === 'PAYMENT_COMPLETED') {\n    window.location.href = '/success?payment=' + event.data.paymentId;\n  }\n});`} copyLabel="iframe-embed">
{`<!-- 1. Create a payment and get the publicUrl from the API response -->
<iframe
  id="payment-iframe"
  src="https://auraspay.com/pay/pay_xxxxxxxxxxxx"
  width="100%"
  height="500"
  frameborder="0"
  style="border-radius: 8px;"
></iframe>

<script>
// 2. Listen for payment completion messages from the iframe
window.addEventListener('message', function(event) {
  if (event.data.type === 'PAYMENT_COMPLETED') {
    window.location.href = '/success?payment=' + event.data.paymentId;
  } else if (event.data.type === 'PAYMENT_FAILED') {
    alert('Payment failed: ' + event.data.error);
  }
});
</script>`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Backend Proxy (Node.js/Express)</h3>
                    <p className="text-[var(--color-text-secondary)] mb-4">For maximum security, create backend endpoints that proxy requests to AURAS Pay API.</p>
                    <CodeBlock language="javascript" copyText={`const axios = require('axios');\nconst AURAS_API_KEY = process.env.AURAS_API_KEY;\nconst AURAS_API_URL = process.env.AURAS_API_URL || '${BASE_URL}';\n\nrouter.post('/create-payment', async (req, res) => {\n  const { amount, currency = 'SOL', label, message } = req.body;\n  const response = await axios.post(AURAS_API_URL + '/v1/payment-links', {\n    amount, currency, label, message,\n    webhookUrl: process.env.APP_URL + '/api/webhook/payment'\n  }, { headers: { 'Authorization': \`Bearer \${AURAS_API_KEY}\` } });\n  res.json(response.data);\n});\n\nrouter.post('/webhook/payment', (req, res) => {\n  const { event_type, data } = req.body;\n  if (event_type === 'payment.completed') {\n    // fulfill order\n  }\n  res.status(200).send('OK');\n});`} copyLabel="backend-proxy">
{`const axios = require('axios');
const AURAS_API_KEY = process.env.AURAS_API_KEY;
const AURAS_API_URL = process.env.AURAS_API_URL || '${BASE_URL}';

// Create payment endpoint
router.post('/create-payment', async (req, res) => {
  try {
    const { amount, currency = 'SOL', label, message } = req.body;
    const response = await axios.post(AURAS_API_URL + '/v1/payment-links', {
      amount, currency, label, message,
      webhookUrl: process.env.APP_URL + '/api/webhook/payment'
    }, {
      headers: { 'Authorization': \`Bearer \${AURAS_API_KEY}\` }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create payment' });
  }
});

// Webhook handler
router.post('/webhook/payment', (req, res) => {
  const { event_type, data } = req.body;
  switch (event_type) {
    case 'payment.completed':
      console.log('Payment completed:', data.payment.id);
      // Fulfill order, send confirmation email
      break;
    case 'payment.failed':
    case 'payment.expired':
      // Handle failure
      break;
  }
  res.status(200).send('OK');
});`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">WooCommerce Gateway (PHP)</h3>
                    <CodeBlock language="php" copyText={`<?php\nclass WC_Auras_Pay_Gateway extends WC_Payment_Gateway {\n    public function process_payment($order_id) {\n        $order = wc_get_order($order_id);\n        $response = wp_remote_post('${BASE_URL}/v1/payment-links', array(\n            'headers' => array(\n                'Authorization' => 'Bearer ' . $this->api_key,\n                'Content-Type' => 'application/json'\n            ),\n            'body' => json_encode(array(\n                'amount' => $order->get_total(),\n                'currency' => 'SOL',\n                'label' => 'Order #' . $order->get_order_number(),\n                'webhookUrl' => home_url('/wc-api/auras_pay_webhook/')\n            ))\n        ));\n        $body = json_decode(wp_remote_retrieve_body($response), true);\n        if ($body['success']) {\n            return array('result' => 'success', 'redirect' => $body['data']['publicUrl']);\n        } else {\n            wc_add_notice('Payment error: ' . $body['error'], 'error');\n            return array('result' => 'failure');\n        }\n    }\n}\n?>`} copyLabel="woocommerce-php">
{`<?php
class WC_Auras_Pay_Gateway extends WC_Payment_Gateway {
    public function process_payment($order_id) {
        $order = wc_get_order($order_id);

        $response = wp_remote_post('${BASE_URL}/v1/payment-links', array(
            'headers' => array(
                'Authorization' => 'Bearer ' . $this->api_key,
                'Content-Type' => 'application/json',
            ),
            'body' => json_encode(array(
                'amount'     => $order->get_total(),
                'currency'   => 'SOL',
                'label'      => 'Order #' . $order->get_order_number(),
                'webhookUrl' => home_url('/wc-api/auras_pay_webhook/'),
                'reference'  => $order->get_id(),
            )),
        ));

        $body = json_decode(wp_remote_retrieve_body($response), true);

        if ($body['success']) {
            $order->update_meta_data('_auras_pay_id', $body['data']['id']);
            $order->save();
            return array('result' => 'success', 'redirect' => $body['data']['publicUrl']);
        } else {
            wc_add_notice('Payment error: ' . ($body['error'] ?? 'Failed'), 'error');
            return array('result' => 'failure');
        }
    }
}
?>`}
                    </CodeBlock>
                  </div>
                </div>
              </div>
            )}

            {/* ── WebView Integration ───────────────────────────── */}
            {activeSection === "webview-integration" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-cyan-400" />WebView Integration
                </h2>
                <div className="space-y-8">
                  <p className="text-[var(--color-text-secondary)] text-lg">
                    Embed AURAS Pay payment pages into your mobile app using a WebView. The payment page sends JavaScript messages
                    when the payment status changes.
                  </p>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">React Native (WebView)</h3>
                    <CodeBlock language="jsx" copyText={`import { WebView } from 'react-native-webview';\n\nconst PaymentWebView = ({ paymentUrl, onSuccess, onError }) => {\n  const handleMessage = (event) => {\n    const data = JSON.parse(event.nativeEvent.data);\n    if (data.type === 'PAYMENT_COMPLETED') onSuccess(data.paymentId);\n    else if (data.type === 'PAYMENT_FAILED') onError(data.error);\n  };\n\n  return (\n    <WebView\n      source={{ uri: paymentUrl }}\n      onMessage={handleMessage}\n      style={{ flex: 1 }}\n    />\n  );\n};`} copyLabel="react-native-webview">
{`import { WebView } from 'react-native-webview';

const PaymentWebView = ({ paymentUrl, onSuccess, onError }) => {
  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PAYMENT_COMPLETED') {
        onSuccess(data.paymentId);
      } else if (data.type === 'PAYMENT_FAILED') {
        onError(data.error);
      }
    } catch (e) {
      console.error('Failed to parse message:', e);
    }
  };

  return (
    <WebView
      source={{ uri: paymentUrl }}
      onMessage={handleMessage}
      style={{ flex: 1 }}
      javaScriptEnabled={true}
      domStorageEnabled={true}
    />
  );
};

// Usage — first create payment via your backend, then:
<PaymentWebView
  paymentUrl={payment.publicUrl}
  onSuccess={(id) => navigation.navigate('Success', { paymentId: id })}
  onError={(msg) => Alert.alert('Payment Failed', msg)}
/>`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Flutter (WebView)</h3>
                    <CodeBlock language="dart" copyText={`import 'package:webview_flutter/webview_flutter.dart';\n\nWebViewController controller = WebViewController()\n  ..setJavaScriptMode(JavaScriptMode.unrestricted)\n  ..addJavaScriptChannel(\n    'FlutterChannel',\n    onMessageReceived: (msg) {\n      final data = jsonDecode(msg.message);\n      if (data['type'] == 'PAYMENT_COMPLETED') {\n        // Handle success\n      }\n    },\n  )\n  ..loadRequest(Uri.parse(paymentUrl));`} copyLabel="flutter-webview">
{`import 'package:webview_flutter/webview_flutter.dart';
import 'dart:convert';

// Create the controller
WebViewController controller = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..addJavaScriptChannel(
    'FlutterChannel',
    onMessageReceived: (JavaScriptMessage msg) {
      final data = jsonDecode(msg.message);
      if (data['type'] == 'PAYMENT_COMPLETED') {
        // Handle success — navigate to success screen
      } else if (data['type'] == 'PAYMENT_FAILED') {
        // Show error dialog
      }
    },
  )
  ..loadRequest(Uri.parse(paymentUrl));

// Use WebViewWidget in your widget tree
WebViewWidget(controller: controller)`}
                    </CodeBlock>
                  </div>

                  <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="text-blue-300 font-semibold mb-2">PostMessage Events</h4>
                        <p className="text-blue-200 text-sm mb-2">The payment page sends these events via <code className="text-purple-400">postMessage</code>:</p>
                        <ul className="text-blue-200 text-sm space-y-1">
                          <li>• <code className="text-purple-400">{`{ type: "PAYMENT_COMPLETED", paymentId: "..." }`}</code> — payment successful</li>
                          <li>• <code className="text-purple-400">{`{ type: "PAYMENT_FAILED", error: "..." }`}</code> — payment failed</li>
                          <li>• <code className="text-purple-400">{`{ type: "PAYMENT_EXPIRED" }`}</code> — payment expired</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Examples ──────────────────────────────────────── */}
            {activeSection === "examples" && (
              <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-8">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-green-400" />Code Examples
                </h2>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">JavaScript/Node.js</h3>
                    <CodeBlock language="javascript" copyText={`const axios = require('axios');\n\nclass AURASPayAPI {\n  constructor(apiKey, baseURL = '${BASE_URL}') {\n    this.apiKey = apiKey;\n    this.baseURL = baseURL;\n  }\n\n  async createPayment(data) {\n    const response = await axios.post(\n      this.baseURL + '/v1/payment-links',\n      data,\n      { headers: { 'Authorization': \`Bearer \${this.apiKey}\` } }\n    );\n    return response.data;\n  }\n\n  async getPayment(id) {\n    const response = await axios.get(\n      \`\${this.baseURL}/v1/payment-links/\${id}\`,\n      { headers: { 'Authorization': \`Bearer \${this.apiKey}\` } }\n    );\n    return response.data;\n  }\n}\n\nconst api = new AURASPayAPI('${KEY}');\nconst payment = await api.createPayment({\n  fiatAmount: 10.00,\n  fiatCurrency: 'USD',\n  currency: 'SOL',\n  label: 'Coffee Purchase',\n  webhookUrl: 'https://your-domain.com/webhook'\n});\nconsole.log('Payment URL:', payment.data.publicUrl);`} copyLabel="js-example">
{`const axios = require('axios');

class AURASPayAPI {
  constructor(apiKey, baseURL = '${BASE_URL}') {
    this.apiKey = apiKey;
    this.baseURL = baseURL;
  }

  async createPayment(data) {
    const response = await axios.post(
      this.baseURL + '/v1/payment-links',
      data,
      { headers: { 'Authorization': \`Bearer \${this.apiKey}\` } }
    );
    return response.data;
  }

  async getPayment(id) {
    const response = await axios.get(
      \`\${this.baseURL}/v1/payment-links/\${id}\`,
      { headers: { 'Authorization': \`Bearer \${this.apiKey}\` } }
    );
    return response.data;
  }
}

// Usage
const api = new AURASPayAPI('${KEY}');

const payment = await api.createPayment({
  fiatAmount: 10.00,
  fiatCurrency: 'USD',
  currency: 'SOL',
  label: 'Coffee Purchase',
  webhookUrl: 'https://your-domain.com/webhook'
});

console.log('Payment URL:', payment.data.publicUrl);
console.log('Payment ID:', payment.data.id);`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Python</h3>
                    <CodeBlock language="python" copyText={`import requests\n\nclass AURASPayAPI:\n    def __init__(self, api_key, base_url='${BASE_URL}'):\n        self.api_key = api_key\n        self.base_url = base_url\n        self.headers = {\n            'Authorization': f'Bearer {api_key}',\n            'Content-Type': 'application/json'\n        }\n\n    def create_payment(self, data):\n        response = requests.post(\n            f'{self.base_url}/v1/payment-links',\n            json=data,\n            headers=self.headers\n        )\n        return response.json()\n\napi = AURASPayAPI('${KEY}')\npayment = api.create_payment({\n    'fiatAmount': 10.00,\n    'fiatCurrency': 'USD',\n    'currency': 'SOL',\n    'label': 'Coffee Purchase',\n    'webhookUrl': 'https://your-domain.com/webhook'\n})\nprint('Payment URL:', payment['data']['publicUrl'])`} copyLabel="python-example">
{`import requests

class AURASPayAPI:
    def __init__(self, api_key, base_url='${BASE_URL}'):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }

    def create_payment(self, data):
        response = requests.post(
            f'{self.base_url}/v1/payment-links',
            json=data,
            headers=self.headers
        )
        return response.json()

    def get_payment(self, payment_id):
        response = requests.get(
            f'{self.base_url}/v1/payment-links/{payment_id}',
            headers=self.headers
        )
        return response.json()

# Usage
api = AURASPayAPI('${KEY}')
payment = api.create_payment({
    'fiatAmount': 10.00,
    'fiatCurrency': 'USD',
    'currency': 'SOL',
    'label': 'Coffee Purchase',
    'webhookUrl': 'https://your-domain.com/webhook'
})
print('Payment URL:', payment['data']['publicUrl'])`}
                    </CodeBlock>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">cURL</h3>
                    <CodeBlock language="bash" copyText={`curl -X POST ${BASE_URL}/v1/payment-links \\\n  -H "Authorization: Bearer ${KEY}" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "fiatAmount": 10.00,\n    "fiatCurrency": "USD",\n    "currency": "SOL",\n    "label": "Coffee Purchase",\n    "webhookUrl": "https://your-domain.com/webhook"\n  }'`} copyLabel="curl-example">
{`curl -X POST ${BASE_URL}/v1/payment-links \\
  -H "Authorization: Bearer ${KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "fiatAmount": 10.00,
    "fiatCurrency": "USD",
    "currency": "SOL",
    "label": "Coffee Purchase",
    "webhookUrl": "https://your-domain.com/webhook"
  }'`}
                    </CodeBlock>
                  </div>

                  <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg p-6 border border-purple-500/30">
                    <h4 className="text-purple-400 font-medium mb-3">Testing Your Integration</h4>
                    <div className="space-y-2 text-[var(--color-text-secondary)]">
                      <div>• Use <a href="https://webhook.site" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">webhook.site <ExternalLink className="w-3 h-3" /></a> to test webhook notifications</div>
                      <div>• Start with small amounts (0.001 SOL) for testing</div>
                      <div>• Check your credit balance regularly during development</div>
                      <div>• Monitor payment status changes in the <Link href="/dashboard" className="text-blue-400 hover:underline">dashboard</Link></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
