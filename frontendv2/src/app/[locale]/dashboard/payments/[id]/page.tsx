"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { paymentsAPI } from "@/services/api";
import { downloadInvoice } from "@/utils/invoiceGenerator";
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  Wallet,
  Hash,
  FileText,
  DollarSign,
  Download,
  Globe,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter as useIntlRouter } from "@/i18n/navigation";

interface Payment {
  id: string;
  publicId: string;
  label: string;
  message?: string;
  amount: string;
  currency: string;
  network: string;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | "FAILED";
  solanaPayUrl: string;
  recipientAddress: string;
  transactionHash?: string;
  createdAt: string;
  updatedAt?: string;
  metadata?: Record<string, unknown>;
  invoiceId?: string;
}

const STATUS_CONFIG = {
  PENDING:   { variant: "warning" as const,  icon: Clock,         label: "Pending" },
  COMPLETED: { variant: "success" as const,  icon: CheckCircle,   label: "Completed" },
  EXPIRED:   { variant: "default" as const,  icon: XCircle,       label: "Expired" },
  FAILED:    { variant: "error" as const,    icon: XCircle,       label: "Failed" },
} as const;

const NETWORK_LABELS: Record<string, string> = {
  solana:   "Solana",
  bitcoin:  "Bitcoin",
  ethereum: "Ethereum",
  bnb:      "BNB Chain",
  tron:     "Tron",
};

function getExplorerUrl(network: string, hash: string): string {
  const map: Record<string, string> = {
    solana:   `https://solscan.io/tx/${hash}`,
    ethereum: `https://etherscan.io/tx/${hash}`,
    bnb:      `https://bscscan.com/tx/${hash}`,
    tron:     `https://tronscan.org/#/transaction/${hash}`,
    bitcoin:  `https://blockchair.com/bitcoin/transaction/${hash}`,
  };
  return map[network.toLowerCase()] ?? `https://solscan.io/tx/${hash}`;
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <p className="text-xs text-[var(--color-text-muted)] mb-1.5 font-medium uppercase tracking-wide">
        {label}
      </p>
      <div className="flex items-center gap-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-primary)] rounded-lg px-3 py-2">
        <p className="flex-1 text-[var(--color-text-primary)] text-sm font-mono truncate">
          {value}
        </p>
        <button
          onClick={handleCopy}
          className="flex-shrink-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          title="Copy"
        >
          {copied
            ? <CheckCircle className="h-4 w-4 text-green-400" />
            : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  valueClass = "",
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-[var(--color-border-primary)] last:border-0">
      <div className="mt-0.5 p-1.5 rounded-md bg-[var(--color-bg-tertiary)] flex-shrink-0">
        <Icon className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wide mb-0.5">
          {label}
        </p>
        <div className={`text-sm text-[var(--color-text-primary)] ${valueClass}`}>
          {value}
        </div>
      </div>
    </div>
  );
}

function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: "bg-green-600",
    error: "bg-red-600",
    info: "bg-blue-600",
  };

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-xl flex items-center gap-2 ${colors[type]}`}
    >
      {type === "success" && <CheckCircle className="h-4 w-4 flex-shrink-0" />}
      {type === "error" && <XCircle className="h-4 w-4 flex-shrink-0" />}
      {message}
    </div>
  );
}

export default function PaymentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const intlRouter = useIntlRouter();
  const id = params.id as string;
  const user = useSelector((state: RootState) => state.auth.user);

  const [payment, setPayment] = useState<Payment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => setToast({ message, type });

  useEffect(() => {
    const fetchPayment = async () => {
      setIsLoading(true);
      try {
        const res = await paymentsAPI.getPayment(id);
        setPayment(res.data.data.payment);
      } catch {
        showToast("Failed to load payment details", "error");
        router.push("/dashboard/create-payment");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPayment();
  }, [id]);

  const handleDownloadInvoice = () => {
    if (!payment) return;
    try {
      const merchantInfo = {
        name: user?.name || "",
        companyName:
          (user as unknown as Record<string, unknown>)?.companyName as string ||
          "",
        legalTradeName:
          (user as unknown as Record<string, unknown>)
            ?.legalTradeName as string || "",
        registeredAddress:
          (user as unknown as Record<string, unknown>)
            ?.registeredAddress as string || "",
        companyMobile:
          (user as unknown as Record<string, unknown>)
            ?.companyMobile as string || "",
        taxNumber:
          (user as unknown as Record<string, unknown>)?.taxNumber as string ||
          "",
        location:
          (user as unknown as Record<string, unknown>)?.location as string ||
          "",
        city:
          (user as unknown as Record<string, unknown>)?.city as string || "",
        email: user?.email || "",
      };
      downloadInvoice(payment, merchantInfo, null);
      showToast("Invoice downloaded!");
    } catch {
      showToast("Failed to generate invoice", "error");
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const payLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/pay/${payment?.publicId}`
      : `/pay/${payment?.publicId}`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[var(--color-border-primary)] border-t-[var(--color-accent)]" />
          <p className="text-sm text-[var(--color-text-muted)]">Loading payment…</p>
        </div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-[var(--color-text-muted)]">Payment not found.</p>
        <Button variant="outline" onClick={() => intlRouter.push("/dashboard/create-payment")}>
          Back to Payment Links
        </Button>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[payment.status] ?? STATUS_CONFIG.PENDING;
  const StatusIcon = statusCfg.icon;
  const networkLabel = NETWORK_LABELS[payment.network.toLowerCase()] ?? payment.network;

  return (
    <div className="max-w-4xl mx-auto px-0 sm:px-2 space-y-5">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Back */}
      <button
        onClick={() => intlRouter.push("/dashboard/create-payment")}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Payment Links
      </button>

      {/* ── Header card ── */}
      <div className="bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-primary)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          {/* Left: label + meta */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant={statusCfg.variant} size="sm">
                <StatusIcon className="h-3 w-3 mr-1" />
                {statusCfg.label}
              </Badge>
              <Badge variant="outline" size="sm">
                {networkLabel}
              </Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] truncate">
              {payment.label}
            </h1>
            {payment.message && (
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                {payment.message}
              </p>
            )}
          </div>

          {/* Right: amount + button */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 flex-shrink-0">
            <div className="text-right">
              <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">Amount</p>
              <p className="text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] tabular-nums">
                {payment.amount}
                <span className="text-base font-medium text-[var(--color-text-muted)] ml-1.5">
                  {payment.currency}
                </span>
              </p>
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={handleDownloadInvoice}
              className="flex-shrink-0"
            >
              <Download className="h-4 w-4 mr-1.5" />
              Download
            </Button>
          </div>
        </div>
      </div>

      {/* ── Two-column grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Payment Details */}
        <div className="bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-primary)] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-1 uppercase tracking-wider">
            Payment Details
          </h2>
          <div className="mt-3">
            <DetailRow
              icon={DollarSign}
              label="Amount"
              value={
                <span className="font-semibold">
                  {payment.amount} {payment.currency}
                </span>
              }
            />
            <DetailRow
              icon={Network}
              label="Network"
              value={networkLabel}
            />
            <DetailRow
              icon={Calendar}
              label="Created"
              value={formatDate(payment.createdAt)}
            />
            {payment.status === "COMPLETED" && payment.updatedAt && (
              <DetailRow
                icon={CheckCircle}
                label="Completed"
                value={formatDate(payment.updatedAt)}
              />
            )}
            <DetailRow
              icon={Wallet}
              label="Recipient Address"
              value={
                <span className="font-mono text-xs break-all leading-relaxed">
                  {payment.recipientAddress}
                </span>
              }
            />
            {payment.transactionHash && (
              <DetailRow
                icon={Hash}
                label="Transaction Hash"
                value={
                  <div className="space-y-1">
                    <span className="font-mono text-xs break-all leading-relaxed block">
                      {payment.transactionHash}
                    </span>
                    <a
                      href={getExplorerUrl(payment.network, payment.transactionHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      View on Explorer
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                }
              />
            )}
          </div>
        </div>

        {/* Share & Links */}
        <div className="bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-primary)] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-1 uppercase tracking-wider">
            Share & Links
          </h2>
          <p className="text-xs text-[var(--color-text-muted)] mb-4">
            Share the pay link with your customer to receive payment.
          </p>
          <div className="space-y-4">
            <CopyField label="Public Pay Link" value={payLink} />
            <CopyField label="Payment URL" value={payment.solanaPayUrl} />
            <CopyField label="Payment ID" value={payment.id} />
          </div>

          {/* Open in browser */}
          <a
            href={payLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-[var(--color-border-primary)] text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] transition-colors"
          >
            <Globe className="h-4 w-4" />
            Open pay page
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* ── Metadata (only if present) ── */}
      {payment.metadata && Object.keys(payment.metadata).length > 0 && (
        <div className="bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-primary)] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)] mb-3 uppercase tracking-wider flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--color-text-muted)]" />
            Additional Information
          </h2>
          <div className="bg-[var(--color-bg-tertiary)] rounded-xl p-4 overflow-x-auto">
            <pre className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              {JSON.stringify(payment.metadata, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
