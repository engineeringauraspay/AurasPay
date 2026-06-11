"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { Transaction } from "@solana/web3.js";
import { useAccount, useSendTransaction, useSwitchChain } from "wagmi";
import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { bsc } from "@reown/appkit/networks";
import {
  CheckCircle, XCircle, Clock, Copy, Check, ExternalLink,
  AlertCircle, Loader2, Wallet,
} from "lucide-react";
import { paymentsAPI, solanaPayAPI, ethereumPayAPI, bnbPayAPI, tronPayAPI } from "@/services/api";
import { useTronPayment } from "@/hooks/useTronPayment";

// ── Types ──────────────────────────────────────────────────────────────────────
interface PublicPayment {
  publicId: string;
  amount: number;
  currency: string;
  network: string;
  label: string;
  message: string;
  solanaPayUrl: string | null;
  qrCodeData: string | null;
  fiatAmount: number | null;
  fiatCurrency: string | null;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | "FAILED";
  createdAt: string;
}

// ── Network config (mirrors old frontend) ─────────────────────────────────────
const NET: Record<string, { name: string; color: string; bg: string; text: string }> = {
  solana:   { name: "Solana",    color: "#9945FF", bg: "bg-purple-500/10", text: "text-purple-400" },
  bitcoin:  { name: "Bitcoin",   color: "#F7931A", bg: "bg-orange-500/10", text: "text-orange-400" },
  ethereum: { name: "Ethereum",  color: "#627EEA", bg: "bg-blue-500/10",   text: "text-blue-400"   },
  bnb:      { name: "BNB Chain", color: "#F0B90B", bg: "bg-yellow-500/10", text: "text-yellow-400" },
  tron:     { name: "Tron",      color: "#EF0027", bg: "bg-red-500/10",    text: "text-red-400"    },
};

// ── Inline toast ───────────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((msg: string, type: "success" | "error" | "info" = "info") => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ msg, type });
    timerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);
  return { toast, show };
}

// ── Small helpers ──────────────────────────────────────────────────────────────
function fmtAmount(n: number | string): string {
  const v = typeof n === "string" ? parseFloat(n) : n;
  if (v >= 1000) return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return String(v);
}

function StatusBadge({ status }: { status: PublicPayment["status"] }) {
  const cfg = {
    PENDING:   { Icon: Clock,        cls: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", label: "Awaiting Payment" },
    COMPLETED: { Icon: CheckCircle,  cls: "bg-green-500/20 text-green-400 border-green-500/30",   label: "Completed"        },
    EXPIRED:   { Icon: AlertCircle,  cls: "bg-gray-500/20 text-gray-400 border-gray-500/30",       label: "Expired"          },
    FAILED:    { Icon: XCircle,      cls: "bg-red-500/20 text-red-400 border-red-500/30",          label: "Failed"           },
  };
  const { Icon, cls, label } = cfg[status] ?? cfg.PENDING;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${cls}`}>
      <Icon className="w-4 h-4" /> {label}
    </span>
  );
}

function CopyBtn({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}
      className="px-3 py-2 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-primary)] text-[var(--color-text-primary)] rounded-lg transition-colors flex items-center gap-1.5 text-sm"
    >
      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
      {label}
    </button>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function PayPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const [payment, setPayment] = useState<PublicPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast, show: showToast } = useToast();

  // ── Ethereum / BNB (wagmi + AppKit) ─────────────────────────────────────────
  const { address: ethAddress, isConnected: ethConnected } = useAccount();
  const { sendTransactionAsync } = useSendTransaction();
  const { switchChainAsync } = useSwitchChain();
  const { open: openModal } = useAppKit();
  const [ethPaying, setEthPaying] = useState(false);
  const [ethTxHash, setEthTxHash] = useState<string | null>(null);
  const [ethStep, setEthStep] = useState<"idle" | "approving" | "splitting">("idle");
  const [bnbPaying, setBnbPaying] = useState(false);
  const [bnbTxHash, setBnbTxHash] = useState<string | null>(null);
  const [bnbStep, setBnbStep] = useState<"idle" | "approving" | "splitting">("idle");
  const pendingEthRef = useRef(false);
  const pendingBnbRef = useRef(false);

  // ── Solana (AppKit Solana adapter) ───────────────────────────────────────────
  const { walletProvider: solanaProvider } = useAppKitProvider<{ signAndSendTransaction: (tx: unknown) => Promise<unknown> }>("solana");
  const { address: solanaAddress, isConnected: solanaConnected } = useAppKitAccount({ namespace: "solana" });
  const [solanaPaying, setSolanaPaying] = useState(false);
  const [solanaSig, setSolanaSig] = useState<string | null>(null);
  const pendingSolanaRef = useRef(false);

  // ── Tron (TronLink injection) ─────────────────────────────────────────────────
  const { isConnected: tronConnected, address: tronAddress, getTronWeb, connectWallet: connectTron, signAndBroadcastTx } = useTronPayment();
  const [tronPaying, setTronPaying] = useState(false);
  const [tronTxId, setTronTxId] = useState<string | null>(null);
  const [tronStep, setTronStep] = useState<"idle" | "approving" | "splitting">("idle");
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  // ── Fetch payment ────────────────────────────────────────────────────────────
  const fetchPayment = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const r = await paymentsAPI.getPublicPayment(publicId);
      const p: PublicPayment = r.data.data?.payment;
      setPayment(p);
      if (p.status !== "PENDING" && pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    } catch (err: unknown) {
      const s = (err as { response?: { status?: number } })?.response?.status;
      if (!silent && (s === 404 || s === 400)) setNotFound(true);
    } finally { if (!silent) setLoading(false); }
  }, [publicId]);

  useEffect(() => {
    fetchPayment(false);
    pollRef.current = setInterval(() => fetchPayment(true), 8000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchPayment]);

  // ── Polling for completion (used by payment handlers) ───────────────────────
  const pollForCompletion = useCallback(async () => {
    for (let i = 0; i < 36; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      try {
        const res = await paymentsAPI.getPublicPayment(publicId);
        const p: PublicPayment = res.data.data.payment;
        if (p.status !== "PENDING") { setPayment(p); return; }
      } catch { /* ignore */ }
    }
  }, [publicId]);

  // ── Auto-trigger on wallet connect ───────────────────────────────────────────
  useEffect(() => {
    if (ethConnected && pendingEthRef.current) { pendingEthRef.current = false; executeEthPayment(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ethConnected]);

  useEffect(() => {
    if (ethConnected && pendingBnbRef.current) { pendingBnbRef.current = false; executeBnbPayment(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ethConnected]);

  useEffect(() => {
    if (solanaConnected && pendingSolanaRef.current) { pendingSolanaRef.current = false; executeSolanaPayment(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solanaConnected]);

  // ── Ethereum payment ─────────────────────────────────────────────────────────
  const executeEthPayment = useCallback(async () => {
    if (!ethAddress || !payment) return;
    setEthPaying(true);
    try {
      const res = await ethereumPayAPI.buildTransaction(payment.publicId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;
      if (!requiresApproval && transaction) {
        setEthStep("splitting");
        const hash = await sendTransactionAsync({ to: transaction.to, value: BigInt(transaction.value), data: transaction.data, gas: transaction.gas ? BigInt(transaction.gas) : undefined });
        setEthTxHash(hash);
        showToast("Payment sent! Confirming on-chain…", "success");
        await pollForCompletion();
      } else if (requiresApproval && steps?.length === 2) {
        setEthStep("approving");
        showToast("Step 1 of 2: Approving token spend…", "info");
        await sendTransactionAsync({ to: steps[0].to, value: BigInt(0), data: steps[0].data, gas: steps[0].gas ? BigInt(steps[0].gas) : undefined });
        setEthStep("splitting");
        showToast("Step 2 of 2: Sending payment…", "info");
        const hash = await sendTransactionAsync({ to: steps[1].to, value: BigInt(0), data: steps[1].data, gas: steps[1].gas ? BigInt(steps[1].gas) : undefined });
        setEthTxHash(hash);
        showToast("Payment sent! Confirming on-chain…", "success");
        await pollForCompletion();
      }
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? "";
      if (msg.includes("User rejected") || msg.includes("User denied")) showToast("Transaction rejected", "error");
      else if (msg.includes("insufficient funds")) showToast("Insufficient ETH for gas fees", "error");
      else showToast(`Payment failed: ${msg || "Unknown error"}`, "error");
    } finally { setEthPaying(false); setEthStep("idle"); }
  }, [ethAddress, payment, sendTransactionAsync, pollForCompletion, showToast]);

  const handleEthPayment = () => {
    if (!ethConnected) { pendingEthRef.current = true; openModal(); return; }
    executeEthPayment();
  };

  // ── BNB payment ──────────────────────────────────────────────────────────────
  const executeBnbPayment = useCallback(async () => {
    if (!ethAddress || !payment) return;
    setBnbPaying(true);
    try {
      const res = await bnbPayAPI.buildTransaction(payment.publicId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;
      await switchChainAsync({ chainId: bsc.id });
      if (!requiresApproval && transaction) {
        setBnbStep("splitting");
        const hash = await sendTransactionAsync({ to: transaction.to, value: BigInt(transaction.value), data: transaction.data, gas: transaction.gas ? BigInt(transaction.gas) : undefined });
        setBnbTxHash(hash);
        showToast("Payment sent! Confirming on-chain…", "success");
        if (hash) await bnbPayAPI.confirmTransaction(payment.publicId, hash).catch(() => {});
        await pollForCompletion();
      } else if (requiresApproval && steps?.length === 2) {
        setBnbStep("approving");
        showToast("Step 1 of 2: Approving token spend…", "info");
        await sendTransactionAsync({ to: steps[0].to, value: BigInt(0), data: steps[0].data, gas: steps[0].gas ? BigInt(steps[0].gas) : undefined });
        setBnbStep("splitting");
        showToast("Step 2 of 2: Sending payment…", "info");
        const hash = await sendTransactionAsync({ to: steps[1].to, value: BigInt(0), data: steps[1].data, gas: steps[1].gas ? BigInt(steps[1].gas) : undefined });
        setBnbTxHash(hash);
        showToast("Payment sent! Confirming on-chain…", "success");
        if (hash) await bnbPayAPI.confirmTransaction(payment.publicId, hash).catch(() => {});
        await pollForCompletion();
      }
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? "";
      if (msg.includes("User rejected") || msg.includes("User denied")) showToast("Transaction rejected", "error");
      else if (msg.includes("insufficient funds")) showToast("Insufficient BNB for gas fees", "error");
      else showToast(`Payment failed: ${msg || "Unknown error"}`, "error");
    } finally { setBnbPaying(false); setBnbStep("idle"); }
  }, [ethAddress, payment, sendTransactionAsync, switchChainAsync, pollForCompletion, showToast]);

  const handleBnbPayment = () => {
    if (!ethConnected) { pendingBnbRef.current = true; openModal(); return; }
    executeBnbPayment();
  };

  // ── Solana payment ───────────────────────────────────────────────────────────
  const executeSolanaPayment = useCallback(async () => {
    if (!solanaAddress || !solanaProvider || !payment) return;
    setSolanaPaying(true);
    try {
      const res = await solanaPayAPI.buildTransaction(payment.publicId, solanaAddress);
      const { transaction: base64Tx } = res.data;
      const txBytes = Uint8Array.from(atob(base64Tx), (c) => c.charCodeAt(0));
      const transaction = Transaction.from(txBytes);
      const result = await solanaProvider.signAndSendTransaction(transaction);
      const sig = typeof result === "string" ? result : (result as { signature?: string })?.signature ?? "";
      setSolanaSig(sig);
      showToast("Payment sent! Confirming on-chain…", "success");
      await pollForCompletion();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? "";
      if (msg.includes("User rejected") || msg.includes("User denied")) showToast("Transaction rejected", "error");
      else if (msg.includes("insufficient")) showToast("Insufficient SOL balance", "error");
      else showToast(`Payment failed: ${msg || "Unknown error"}`, "error");
    } finally { setSolanaPaying(false); }
  }, [solanaAddress, solanaProvider, payment, pollForCompletion, showToast]);

  const handleSolanaPayment = () => {
    if (!solanaConnected) { pendingSolanaRef.current = true; openModal({ namespace: "solana" } as Parameters<typeof openModal>[0]); return; }
    executeSolanaPayment();
  };

  // ── Tron payment ──────────────────────────────────────────────────────────────
  const handleTronPayment = async () => {
    if (!payment) return;
    let sender = tronAddress;
    if (!tronConnected) {
      sender = await connectTron();
      if (!sender) { showToast("TronLink not detected — install TronLink", "error"); return; }
    }
    const tw = getTronWeb();
    sender = tw?.defaultAddress?.base58 || sender;
    if (!sender) { showToast("Could not read TronLink address — please unlock TronLink", "error"); return; }
    setTronPaying(true);
    try {
      const res = await tronPayAPI.buildTransaction(payment.publicId, sender);
      const { requiresApproval, unsignedTransaction, unsignedTransactions } = res.data;
      if (!requiresApproval && unsignedTransaction) {
        setTronStep("splitting");
        showToast(`Confirm ${payment.amount} ${payment.currency} in TronLink`, "info");
        const txId = await signAndBroadcastTx(unsignedTransaction);
        setTronTxId(txId);
        showToast("Payment sent! Confirming on-chain…", "success");
        await tronPayAPI.confirmTransaction(payment.publicId, txId).catch(() => {});
        await pollForCompletion();
      } else if (requiresApproval && unsignedTransactions?.length === 2) {
        setTronStep("approving");
        showToast("Step 1 of 2: Approving USDT spend…", "info");
        await signAndBroadcastTx(unsignedTransactions[0].transaction);
        setTronStep("splitting");
        showToast("Step 2 of 2: Sending payment…", "info");
        const txId = await signAndBroadcastTx(unsignedTransactions[1].transaction);
        setTronTxId(txId);
        showToast("Payment sent! Confirming on-chain…", "success");
        await tronPayAPI.confirmTransaction(payment.publicId, txId).catch(() => {});
        await pollForCompletion();
      }
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? "";
      if (msg.includes("already pending")) showToast("TronLink has a pending request — open TronLink and complete or reject it", "error");
      else if (msg.includes("Rejected") || msg.includes("declined")) showToast("Transaction rejected", "error");
      else if (msg.includes("balance")) showToast("Insufficient TRX balance", "error");
      else showToast(`Payment failed: ${msg || "Unknown error"}`, "error");
    } finally { setTronPaying(false); setTronStep("idle"); }
  };

  // ── Not found ────────────────────────────────────────────────────────────────
  if (notFound) return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col items-center justify-center p-6">
      <XCircle className="w-12 h-12 text-red-400 mb-4" />
      <h1 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">Payment Not Found</h1>
      <p className="text-[var(--color-text-muted)] text-sm text-center max-w-xs">This payment link is invalid or has been removed.</p>
    </div>
  );

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)] mx-auto" />
        <p className="mt-4 text-[var(--color-text-muted)]">Loading payment…</p>
      </div>
    </div>
  );

  const net = NET[payment?.network ?? ""] ?? { name: payment?.network ?? "Unknown", color: "#6B7280", bg: "bg-gray-500/10", text: "text-gray-400" };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Toast notification */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-2 transition-all ${
          toast.type === "success" ? "bg-green-500/20 border border-green-500/30 text-green-300" :
          toast.type === "error"   ? "bg-red-500/20 border border-red-500/30 text-red-300" :
                                     "bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] text-[var(--color-text-primary)]"
        }`}>
          {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="border-b border-[var(--color-border-primary)] bg-[var(--color-bg-card)]/95 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a href="https://auraspay.com" target="_blank" rel="noopener noreferrer">
            <img src="/_dashapp/auraspay-official-logo.png" alt="AurasPay" className="h-8 w-auto object-contain" />
          </a>
          {payment && <StatusBadge status={payment.status} />}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

          {/* Left: details */}
          <div className="space-y-8">
            {/* Network badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${net.bg} border border-[var(--color-border-primary)]`}>
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: net.color }} />
              <span className={`font-medium ${net.text}`}>{net.name}</span>
            </div>

            {/* Amount */}
            <div>
              <p className="text-[var(--color-text-muted)] text-sm mb-2">Amount Due</p>
              {payment?.fiatAmount && (
                <p className="text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] mb-1">
                  {Number(payment.fiatAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })} {payment.fiatCurrency}
                </p>
              )}
              <div className="flex items-end gap-2 flex-wrap">
                <span className={`font-bold text-[var(--color-text-primary)] ${payment?.fiatAmount ? "text-xl" : "text-4xl sm:text-5xl"}`}>
                  {fmtAmount(payment?.amount ?? 0)}
                </span>
                <span className={`font-medium text-[var(--color-text-muted)] ${payment?.fiatAmount ? "text-base" : "text-xl sm:text-2xl"}`}>
                  {payment?.currency}
                </span>
              </div>
              {payment?.fiatAmount && <p className="text-xs text-[var(--color-text-muted)] mt-1">Converted at time of creation</p>}
            </div>

            {/* Details card */}
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-6 space-y-4">
              {payment?.label && (
                <div><p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wide mb-0.5">Label</p>
                  <p className="text-[var(--color-text-primary)] font-medium">{payment.label}</p></div>
              )}
              {payment?.message && payment.message !== payment.publicId && (
                <div><p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wide mb-0.5">Reference</p>
                  <p className="text-[var(--color-text-primary)] text-sm break-all">{payment.message}</p></div>
              )}
              <div><p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wide mb-0.5">Created</p>
                <p className="text-[var(--color-text-primary)] text-sm">{payment ? new Date(payment.createdAt).toLocaleString() : ""}</p></div>
            </div>
          </div>

          {/* Right: actions */}
          <div className="flex flex-col gap-6">
            {/* Action buttons */}
            <div className="space-y-4">
              {payment?.status === "COMPLETED" && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                  <p className="text-green-400 font-semibold text-lg">Payment Completed</p>
                  <p className="text-gray-400 text-sm mt-1">Thank you for your payment</p>
                </div>
              )}
              {payment?.status === "EXPIRED" && (
                <div className="bg-gray-500/10 border border-gray-500/30 rounded-xl p-6 text-center">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-400 font-semibold">Payment Expired</p>
                </div>
              )}
              {payment?.status === "FAILED" && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
                  <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                  <p className="text-red-400 font-semibold">Payment Failed</p>
                </div>
              )}

              {payment?.status === "PENDING" && (
                <>
                  {/* ── Ethereum ── */}
                  {payment.network === "ethereum" && (
                    <div className="space-y-3">
                      {ethConnected && (
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-400" />
                          <span className="text-blue-400 text-xs font-mono truncate">{ethAddress}</span>
                        </div>
                      )}
                      {ethStep === "approving" && (
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                          <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
                          <div><p className="text-blue-400 text-sm font-medium">Step 1 of 2 — Approving token</p>
                            <p className="text-blue-400/70 text-xs">Confirm in your wallet</p></div>
                        </div>
                      )}
                      {ethStep === "splitting" && (
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                          <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
                          <div><p className="text-blue-400 text-sm font-medium">Sending payment…</p>
                            <p className="text-blue-400/70 text-xs">Confirm in your wallet</p></div>
                        </div>
                      )}
                      <button onClick={handleEthPayment} disabled={ethPaying} style={{ backgroundColor: net.color }}
                        className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity">
                        {ethPaying ? <><Loader2 className="w-5 h-5 animate-spin" />Processing…</> :
                          ethConnected ? <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</> :
                          <><Wallet className="w-5 h-5" />Connect Wallet to Pay</>}
                      </button>
                      {ethTxHash && (
                        <a href={`https://etherscan.io/tx/${ethTxHash}`} target="_blank" rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                          <ExternalLink className="w-4 h-4" />View on Etherscan
                        </a>
                      )}
                      {(payment.currency === "USDC" || payment.currency === "USDT") && ethStep === "idle" && (
                        <p className="text-center text-gray-500 text-xs">Requires 2 wallet confirmations (approve + pay)</p>
                      )}
                    </div>
                  )}

                  {/* ── BNB ── */}
                  {payment.network === "bnb" && (
                    <div className="space-y-3">
                      {ethConnected && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-yellow-400" />
                          <span className="text-yellow-400 text-xs font-mono truncate">{ethAddress}</span>
                        </div>
                      )}
                      {bnbStep === "approving" && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                          <Loader2 className="w-4 h-4 text-yellow-400 animate-spin shrink-0" />
                          <div><p className="text-yellow-400 text-sm font-medium">Step 1 of 2 — Approving token</p>
                            <p className="text-yellow-400/70 text-xs">Confirm in your wallet</p></div>
                        </div>
                      )}
                      {bnbStep === "splitting" && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                          <Loader2 className="w-4 h-4 text-yellow-400 animate-spin shrink-0" />
                          <div><p className="text-yellow-400 text-sm font-medium">Sending payment…</p>
                            <p className="text-yellow-400/70 text-xs">Confirm in your wallet</p></div>
                        </div>
                      )}
                      <button onClick={handleBnbPayment} disabled={bnbPaying} style={{ backgroundColor: net.color }}
                        className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity">
                        {bnbPaying ? <><Loader2 className="w-5 h-5 animate-spin" />Processing…</> :
                          ethConnected ? <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</> :
                          <><Wallet className="w-5 h-5" />Connect Wallet to Pay</>}
                      </button>
                      {bnbTxHash && (
                        <a href={`https://bscscan.com/tx/${bnbTxHash}`} target="_blank" rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm">
                          <ExternalLink className="w-4 h-4" />View on BscScan
                        </a>
                      )}
                    </div>
                  )}

                  {/* ── Solana ── */}
                  {payment.network === "solana" && (
                    <div className="space-y-3">
                      {solanaConnected && (
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-purple-400" />
                          <span className="text-purple-400 text-xs font-mono truncate">{solanaAddress}</span>
                        </div>
                      )}
                      <button onClick={handleSolanaPayment} disabled={solanaPaying} style={{ backgroundColor: net.color }}
                        className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity">
                        {solanaPaying ? <><Loader2 className="w-5 h-5 animate-spin" />Processing…</> :
                          solanaConnected ? <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</> :
                          <><Wallet className="w-5 h-5" />Connect Wallet to Pay</>}
                      </button>
                      {solanaSig && (
                        <a href={`https://solscan.io/tx/${solanaSig}`} target="_blank" rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 text-purple-400 hover:text-purple-300 text-sm">
                          <ExternalLink className="w-4 h-4" />View on Solscan
                        </a>
                      )}
                    </div>
                  )}

                  {/* ── Tron ── */}
                  {payment.network === "tron" && (
                    <div className="space-y-3">
                      {isMobile && !tronConnected && tronStep === "idle" ? (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm space-y-2">
                          <p className="text-red-400 font-semibold">Pay with TronLink Scanner</p>
                          <p className="text-gray-400 text-xs">Open TronLink → copy the link below and open it in TronLink browser.</p>
                          <button onClick={() => { navigator.clipboard.writeText(window.location.href); showToast("Link copied! Open TronLink → Discover → paste in address bar", "info"); }}
                            className="w-full py-3 rounded-xl font-medium text-[var(--color-text-secondary)] bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] hover:bg-[var(--color-bg-hover)] flex items-center justify-center gap-2 text-sm">
                            <Copy className="w-4 h-4" />Copy link → open in TronLink browser
                          </button>
                        </div>
                      ) : (
                        <>
                          {tronConnected && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-red-400" />
                              <span className="text-red-400 text-xs font-mono truncate">{tronAddress}</span>
                            </div>
                          )}
                          {tronStep === "approving" && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                              <Loader2 className="w-4 h-4 text-red-400 animate-spin shrink-0" />
                              <div><p className="text-red-400 text-sm font-medium">Step 1 of 2 — Approving USDT</p>
                                <p className="text-red-400/70 text-xs">Confirm in TronLink</p></div>
                            </div>
                          )}
                          {tronStep === "splitting" && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                              <Loader2 className="w-4 h-4 text-red-400 animate-spin shrink-0" />
                              <div><p className="text-red-400 text-sm font-medium">Sending payment…</p>
                                <p className="text-red-400/70 text-xs">Confirm in TronLink</p></div>
                            </div>
                          )}
                          <button onClick={handleTronPayment} disabled={tronPaying} style={{ backgroundColor: net.color }}
                            className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity">
                            {tronPaying ? <><Loader2 className="w-5 h-5 animate-spin" />Processing…</> :
                              tronConnected ? <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</> :
                              <><Wallet className="w-5 h-5" />Pay with TronLink</>}
                          </button>
                          {tronTxId && (
                            <a href={`https://tronscan.org/#/transaction/${tronTxId}`} target="_blank" rel="noopener noreferrer"
                              className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm">
                              <ExternalLink className="w-4 h-4" />View on Tronscan
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* ── Bitcoin / fallback ── */}
                  {(payment.network === "bitcoin" || !["ethereum", "bnb", "solana", "tron"].includes(payment.network)) && payment.solanaPayUrl && (
                    <div className="space-y-3">
                      <button
                        onClick={() => { window.location.href = payment.solanaPayUrl!; }}
                        style={{ backgroundColor: net.color }}
                        className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                      >
                        <Wallet className="w-5 h-5" />Open in Wallet
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border-primary)] mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-6 flex items-center justify-center gap-2">
          <p className="text-[var(--color-text-muted)] text-sm">Powered by</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a href="https://auraspay.com" target="_blank" rel="noopener noreferrer">
            <img src="/_dashapp/auraspay-official-logo.png" alt="AurasPay" className="h-5 w-auto object-contain opacity-80" />
          </a>
        </div>
      </footer>
    </div>
  );
}
