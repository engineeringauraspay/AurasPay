"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRouter } from "next/navigation";
import { paymentsAPI } from "@/services/api";
import { PageHeader, PageTitle } from "@/components";
import { Badge } from "@/components/ui/badge";
import {
  Copy, Check, ExternalLink, Clock, CheckCircle, XCircle,
  RefreshCw, CreditCard, QrCode, Download, Plus,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PaymentLink {
  id: string;
  publicId: string;
  amount: string;
  currency: string;
  network: string;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | "FAILED";
  label?: string;
  createdAt: string;
}

interface SupportedNetwork {
  name: string;
  tokens: string[];
}

interface PaymentResult {
  payment: {
    id: string;
    publicId: string;
    amount: string;
    currency: string;
    network: string;
    status: string;
    fiatAmount?: number;
    fiatCurrency?: string;
    qrCodeData?: string;
    solanaPayUrl?: string;
  };
  publicUrl: string;
  recipientWallet?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STABLECOINS = ["USDC", "USDT"];
const COINGECKO_IDS: Record<string, string> = {
  SOL: "solana", ETH: "ethereum", BTC: "bitcoin", BNB: "binancecoin", TRX: "tron",
};
const FIAT_CURRENCIES = ["USD", "EUR", "GBP", "AED", "JPY", "CAD", "AUD", "SGD", "INR"];

const FALLBACK_NETWORKS: Record<string, SupportedNetwork> = {
  solana:   { name: "Solana",          tokens: ["SOL", "USDC", "USDT"] },
  ethereum: { name: "Ethereum",        tokens: ["ETH", "USDC", "USDT"] },
  bnb:      { name: "BNB Smart Chain", tokens: ["BNB", "USDT"] },
  tron:     { name: "Tron",            tokens: ["TRX", "USDT"] },
};

const ADDR_PLACEHOLDER: Record<string, string> = {
  solana:   "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  ethereum: "0x742d35Cc6634C0532925a3b8D4C0C8b3C2e1e1e1",
  bnb:      "0x742d35Cc6634C0532925a3b8D4C0C8b3C2e1e1e1",
  tron:     "TXFBqBbqJommqZf7G7pMF8...",
  bitcoin:  "bc1p... or bc1q...",
};

const ADDR_HELP: Record<string, string> = {
  solana:   "Solana wallet address (Base58, ~44 chars)",
  ethereum: "Ethereum address (0x…, 42 chars)",
  bnb:      "BNB Smart Chain address (0x…, 42 chars)",
  tron:     "Tron address (starts with T, 34 chars)",
  bitcoin:  "Bitcoin address (Legacy, SegWit or Taproot)",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PaymentLink["status"] }) {
  const map = {
    PENDING:   { label: "Pending",   variant: "warning" as const, Icon: Clock },
    COMPLETED: { label: "Completed", variant: "success" as const, Icon: CheckCircle },
    EXPIRED:   { label: "Expired",   variant: "error"   as const, Icon: XCircle },
    FAILED:    { label: "Failed",    variant: "error"   as const, Icon: XCircle },
  };
  const { label, variant, Icon } = map[status] ?? map.PENDING;
  return (
    <Badge variant={variant} size="sm" className="gap-1 shrink-0">
      <Icon className="w-3 h-3" />{label}
    </Badge>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handle}
      className="p-1.5 rounded-md hover:bg-[var(--color-bg-secondary)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
      title="Copy"
    >
      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    await copyToClipboard(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div>
      <p className="text-xs text-[var(--color-text-muted)] mb-1.5">{label}</p>
      <div className="flex items-center gap-0">
        <input
          readOnly
          value={value}
          className="flex-1 min-w-0 px-3 py-2 text-sm font-mono rounded-l-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] truncate"
        />
        <button
          type="button"
          onClick={handle}
          className="px-3 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white rounded-r-lg transition-colors shrink-0"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    await copyToClipboard(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handle}
      className="py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white text-sm transition-colors flex items-center justify-center gap-2"
    >
      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
      {copied ? "Copied!" : "Copy Link"}
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PaymentLinksPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const router = useRouter();

  // ── Form state
  const [form, setForm] = useState({
    network: "solana",
    currency: "SOL",
    fiatAmount: "",
    fiatCurrency: "USD",
    amount: "",
    label: "",
    message: "",
    walletAddress: "",
  });
  const [supportedNetworks, setSupportedNetworks] = useState<Record<string, SupportedNetwork>>(FALLBACK_NETWORKS);
  const [cryptoPrice, setCryptoPrice] = useState<number | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);

  // ── Payments list state
  const [payments, setPayments] = useState<PaymentLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiStats, setApiStats] = useState<{
    total: number; completed: number; pending: number; volume: number;
  } | null>(null);

  // ── Load supported networks
  useEffect(() => {
    paymentsAPI.getSupportedTokens()
      .then((r) => {
        const networks = r.data.data?.networks;
        if (networks) setSupportedNetworks(networks);
      })
      .catch(() => {/* keep fallback */});
  }, []);

  // ── Auto-populate wallet address when network changes
  useEffect(() => {
    if (!user) return;
    const addrMap: Record<string, string | null> = {
      solana:   user.walletAddress,
      ethereum: user.ethAddress,
      bnb:      user.bnbAddress,
      tron:     user.tronAddress,
    };
    setForm((f) => ({ ...f, walletAddress: addrMap[f.network] ?? "" }));
  }, [form.network, user]);

  // ── Live price from CoinGecko
  useEffect(() => {
    const { currency, fiatCurrency } = form;
    if (STABLECOINS.includes(currency)) { setCryptoPrice(fiatCurrency === "USD" ? 1 : null); return; }
    const coinId = COINGECKO_IDS[currency];
    if (!coinId) { setCryptoPrice(null); return; }
    setPriceLoading(true);
    fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=${fiatCurrency.toLowerCase()}`)
      .then((r) => r.json())
      .then((d) => setCryptoPrice(d[coinId]?.[fiatCurrency.toLowerCase()] ?? null))
      .catch(() => setCryptoPrice(null))
      .finally(() => setPriceLoading(false));
  }, [form.currency, form.fiatCurrency]);

  // ── Load payments list + real stats (independent — stats failure never blanks the list)
  const load = useCallback(() => {
    setIsLoading(true);
    paymentsAPI.getPayments({ limit: 50 })
      .then((r) => {
        setPayments(r.data.data?.payments ?? []);
        const total = r.data.data?.pagination?.totalItems;
        if (total !== undefined) {
          setApiStats((prev) => ({ completed: 0, pending: 0, volume: 0, ...prev, total }));
        }
      })
      .catch(() => setPayments([]))
      .finally(() => setIsLoading(false));

    paymentsAPI.getStats()
      .then((r) => {
        const counts = r.data.data?.paymentCounts ?? {};
        setApiStats((prev) => ({
          total: prev?.total ?? 0,
          completed: counts.completed ?? 0,
          pending: counts.pending ?? 0,
          volume: parseFloat(String(r.data.data?.totalAmountReceived ?? "0")),
        }));
      })
      .catch(() => {/* stats unavailable — list still shows */});
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Handlers
  const handleNetworkChange = (network: string) => {
    const firstToken = supportedNetworks[network]?.tokens[0] ?? "SOL";
    setForm((f) => ({ ...f, network, currency: firstToken, amount: "", fiatAmount: "" }));
  };

  const handleFiatChange = (fiat: string) => {
    setForm((f) => {
      const next = { ...f, fiatAmount: fiat };
      if (fiat && cryptoPrice) {
        const crypto = parseFloat(fiat) / cryptoPrice;
        next.amount = isNaN(crypto) ? "" : crypto.toFixed(8).replace(/\.?0+$/, "");
      } else if (!fiat) next.amount = "";
      return next;
    });
  };

  const handleCryptoChange = (crypto: string) => {
    setForm((f) => {
      const next = { ...f, amount: crypto };
      if (crypto && cryptoPrice) {
        const fiat = parseFloat(crypto) * cryptoPrice;
        next.fiatAmount = isNaN(fiat) ? "" : fiat.toFixed(2);
      } else if (!crypto) next.fiatAmount = "";
      return next;
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) { setError("Enter a valid amount."); return; }
    if (!form.label.trim()) { setError("Label is required."); return; }
    setError("");
    setIsCreating(true);
    try {
      const res = await paymentsAPI.createPaymentLink({
        amount: parseFloat(form.amount),
        network: form.network,
        currency: form.currency,
        label: form.label.trim(),
        message: form.message || undefined,
        walletAddress: form.walletAddress || undefined,
        fiatAmount: form.fiatAmount ? parseFloat(form.fiatAmount) : undefined,
        fiatCurrency: form.fiatAmount ? form.fiatCurrency : undefined,
      });
      setPaymentResult(res.data.data);
      load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Failed to create payment link.");
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setPaymentResult(null);
    setForm({ network: "solana", currency: "SOL", fiatAmount: "", fiatCurrency: "USD", amount: "", label: "", message: "", walletAddress: user?.walletAddress ?? "" });
    setError("");
  };

  const downloadQR = () => {
    if (!paymentResult?.payment?.qrCodeData) return;
    const a = document.createElement("a");
    a.href = paymentResult.payment.qrCodeData;
    a.download = `payment-qr-${paymentResult.payment.id}.png`;
    a.click();
  };

  const fmtAmt = (raw: string) => {
    const n = parseFloat(raw || "0");
    return n >= 1000 ? n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : n.toFixed(4);
  };

  const paymentUrl = (p: PaymentLink) =>
    typeof window !== "undefined" ? `${window.location.origin}/pay/${p.publicId}` : `/pay/${p.publicId}`;

  const stats = {
    total: apiStats?.total ?? payments.length,
    completed: apiStats?.completed ?? payments.filter((p) => p.status === "COMPLETED").length,
    pending: apiStats?.pending ?? payments.filter((p) => p.status === "PENDING").length,
    volume: apiStats?.volume ?? payments.filter((p) => p.status === "COMPLETED").reduce((s, p) => s + parseFloat(p.amount || "0"), 0),
  };

  // ── Field style helpers
  const inputCls = "w-full px-3 py-2.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-colors";
  const labelCls = "block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5";

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        leftSection={<PageTitle title="Payment Links" subtitle="Create and share crypto payment requests" />}
        rightSection={
          <button
            onClick={load}
            className="p-2 rounded-lg hover:bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        }
      />

      {/* ── Create Payment Section ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Form */}
        <div className="bg-[var(--color-bg-card)] rounded-[20px] border border-[var(--color-border-primary)] p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-[var(--color-primary)]" />
            </div>
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Payment Details</h2>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            {/* Network */}
            <div>
              <label className={labelCls}>Blockchain Network</label>
              <select
                value={form.network}
                onChange={(e) => handleNetworkChange(e.target.value)}
                className={inputCls}
              >
                {Object.entries(supportedNetworks).map(([key, net]) => (
                  <option key={key} value={key}>{net.name}</option>
                ))}
              </select>
            </div>

            {/* Currency */}
            <div>
              <label className={labelCls}>Token</label>
              <select
                value={form.currency}
                onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value, amount: "", fiatAmount: "" }))}
                className={inputCls}
              >
                {(supportedNetworks[form.network]?.tokens ?? []).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Fiat amount */}
            <div>
              <label className={labelCls}>
                Fiat Amount <span className="text-[var(--color-text-muted)] font-normal">(optional — auto-converts)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 10.00"
                  value={form.fiatAmount}
                  onChange={(e) => handleFiatChange(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-colors"
                />
                <select
                  value={form.fiatCurrency}
                  onChange={(e) => setForm((f) => ({ ...f, fiatCurrency: e.target.value }))}
                  className="w-24 shrink-0 px-2 py-2.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-colors"
                >
                  {FIAT_CURRENCIES.map((fc) => <option key={fc} value={fc}>{fc}</option>)}
                </select>
              </div>
              <p className="text-[11px] mt-1.5 text-[var(--color-text-muted)]">
                {priceLoading && "Fetching live price…"}
                {!priceLoading && cryptoPrice && !STABLECOINS.includes(form.currency) &&
                  `1 ${form.currency} ≈ ${cryptoPrice.toLocaleString()} ${form.fiatCurrency}`}
              </p>
            </div>

            {/* Crypto amount */}
            <div>
              <label className={labelCls}>
                Amount <span className="text-[var(--color-text-muted)] font-normal">({form.currency})</span>
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                placeholder={STABLECOINS.includes(form.currency) ? "10.00" : "0.1"}
                value={form.amount}
                onChange={(e) => handleCryptoChange(e.target.value)}
                className={inputCls}
              />
              {form.fiatAmount && form.amount && (
                <p className="text-[11px] mt-1.5 text-green-400">
                  {form.fiatAmount} {form.fiatCurrency} ≈ {form.amount} {form.currency}
                </p>
              )}
            </div>

            {/* Label */}
            <div>
              <label className={labelCls}>Label *</label>
              <input
                type="text"
                required
                maxLength={100}
                placeholder="e.g. Invoice #42, Product purchase…"
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                className={inputCls}
              />
            </div>

            {/* Message */}
            <div>
              <label className={labelCls}>
                Note <span className="text-[var(--color-text-muted)] font-normal">(optional)</span>
              </label>
              <textarea
                maxLength={200}
                rows={2}
                placeholder="e.g. Thanks for your order!"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                className={`${inputCls} resize-none`}
              />
            </div>

            {/* Wallet address */}
            <div>
              <label className={labelCls}>
                Recipient Wallet ({form.network.charAt(0).toUpperCase() + form.network.slice(1)})
              </label>
              <input
                type="text"
                required
                readOnly
                placeholder={ADDR_PLACEHOLDER[form.network] ?? "Wallet address"}
                value={form.walletAddress}
                className={`${inputCls} font-mono text-xs cursor-default select-all`}
              />
              <p className="text-[11px] mt-1.5 text-[var(--color-text-muted)]">
                {ADDR_HELP[form.network]} — set in{" "}
                <a href="/dashboard/settings" className="text-[var(--color-primary)] hover:underline">
                  Settings → Wallets
                </a>
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isCreating}
              className="w-full py-3 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating…
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Payment Link
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right panel */}
        {paymentResult ? (
          <div className="bg-[var(--color-bg-card)] rounded-[20px] border border-[var(--color-border-primary)] flex flex-col p-6 gap-5">

            {/* Success badge */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Payment Link Ready</h2>
                <p className="text-xs text-[var(--color-text-muted)]">Share it with your customer to collect payment</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full bg-yellow-400/10 text-yellow-400 shrink-0">
                <Clock className="w-3 h-3" />
                {paymentResult.payment.status}
              </span>
            </div>

            {/* Payment details */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Amount", value: `${fmtAmt(paymentResult.payment.amount)} ${paymentResult.payment.currency}` },
                { label: "Network", value: paymentResult.payment.network },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] px-4 py-3">
                  <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">{value}</p>
                </div>
              ))}
            </div>

            {/* URL box */}
            <div className="rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] px-4 py-3">
              <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider mb-1.5">Payment URL</p>
              <p className="text-xs text-[var(--color-primary)] font-mono break-all leading-relaxed">{paymentResult.publicUrl}</p>
            </div>

            {/* Step instructions */}
            <div className="space-y-2">
              <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">How to share</p>
              {[
                { step: "1", text: "Copy the link below and send it via email, WhatsApp, or any messenger" },
                { step: "2", text: "Or click Open Link to preview the payment page and share directly" },
                { step: "3", text: "Your customer pays — you'll be notified once completed" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{step}</span>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{text}</p>
                </div>
              ))}
            </div>

            {/* Primary actions */}
            <div className="grid grid-cols-2 gap-3">
              <CopyLinkButton url={paymentResult.publicUrl} />
              <a
                href={paymentResult.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open Link
              </a>
            </div>

            {/* Secondary actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={downloadQR}
                disabled={!paymentResult.payment.qrCodeData}
                className="py-2.5 rounded-xl border border-[var(--color-border-primary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                Download QR
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="py-2.5 rounded-xl border border-[var(--color-border-primary)] text-[var(--color-text-muted)] hover:bg-[var(--color-bg-secondary)] text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Another
              </button>
            </div>
          </div>
        ) : (
          /* Placeholder */
          <div className="bg-[var(--color-bg-card)] rounded-[20px] border border-[var(--color-border-primary)] flex flex-col p-6 gap-6">
            {/* Header */}
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] flex items-center justify-center mb-4">
                <QrCode className="w-6 h-6 text-[var(--color-text-muted)]" />
              </div>
              <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1">How it works</h3>
              <p className="text-sm text-[var(--color-text-muted)]">Create a payment link and share it — your customer pays in crypto, you receive it directly.</p>
            </div>

            {/* Steps */}
            <div className="space-y-4">
              {[
                { step: "1", title: "Fill in the form", desc: "Enter the amount, currency, and network you want to accept." },
                { step: "2", title: "Copy or open your link", desc: "Once created, copy the link to send it, or open it to preview the payment page." },
                { step: "3", title: "Get paid", desc: "When your customer completes payment, the funds go directly to your wallet." },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-center justify-center text-[var(--color-primary)] text-sm font-bold shrink-0">
                    {step}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text-primary)]">{title}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA hint */}
            <div className="rounded-xl border border-dashed border-[var(--color-border-primary)] px-4 py-3 flex items-center gap-3">
              <CreditCard className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
              <p className="text-xs text-[var(--color-text-muted)]">Fill in the form on the left and click <span className="text-[var(--color-text-primary)] font-medium">Create Payment Link</span> to get started.</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Links",       value: stats.total },
          { label: "Completed",         value: stats.completed },
          { label: "Pending",           value: stats.pending },
          { label: "Completed Volume",  value: fmtAmt(String(stats.volume)) },
        ].map((s) => (
          <div key={s.label} className="bg-[var(--color-bg-card)] rounded-[16px] border border-[var(--color-border-primary)] p-4">
            <p className="text-[var(--color-text-muted)] text-xs mb-1">{s.label}</p>
            <p className="text-[var(--color-text-primary)] text-2xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Payment Links List ────────────────────────────────────────────── */}
      <div className="bg-[var(--color-bg-card)] rounded-[20px] border border-[var(--color-border-primary)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[var(--color-border-primary)]">
          <h2 className="text-[var(--color-text-primary)] text-base font-medium">Payment Links</h2>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[var(--color-bg-secondary)] animate-pulse" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] flex items-center justify-center mx-auto mb-4">
              <ExternalLink className="w-6 h-6 text-[var(--color-text-muted)]" />
            </div>
            <p className="text-[var(--color-text-muted)] text-sm">No payment links yet.</p>
            <p className="text-[var(--color-text-muted)] text-xs mt-1">Fill in the form above to create your first link.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border-primary)]">
            {payments.map((p) => {
              const url = paymentUrl(p);
              const date = new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 px-4 sm:px-6 py-4 hover:bg-[var(--color-bg-secondary)] transition-colors cursor-pointer"
                  onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
                >
                  <StatusBadge status={p.status} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[var(--color-text-primary)] text-sm font-medium">
                        {fmtAmt(p.amount)} {p.currency}
                      </span>
                      <span className="text-[var(--color-text-muted)] text-xs bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded-full uppercase">
                        {p.network}
                      </span>
                      {p.label && (
                        <span className="text-[var(--color-text-muted)] text-xs">· {p.label}</span>
                      )}
                    </div>
                    <p className="text-[var(--color-text-muted)] text-xs mt-0.5 truncate">
                      {date} · {url}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <CopyButton text={url} />
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md hover:bg-[var(--color-bg-secondary)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                      title="Open payment page"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
