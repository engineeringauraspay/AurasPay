"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { updateUser } from "@/store/slices/authSlice";
import {
  authAPI,
  creditsAPI,
  subscriptionAPI,
  paymentsAPI,
} from "@/services/api";
import {
  CreditCard,
  Check,
  AlertCircle,
  Package,
  Star,
  Wallet,
  RefreshCw,
  Trash2,
  Zap,
  TrendingUp,
  Shield,
  Rocket,
  X,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface CreditPackage {
  id: string;
  name: string;
  credits: number | string;
  price: number | string;
  pricePerCredit: number;
  popular: boolean;
  description: string;
  savings?: string;
  isMonthly?: boolean;
  isCustom?: boolean;
  allowsApiKey?: boolean;
  minCredits?: number;
  maxCredits?: number;
  allowedFor?: string;
  subscriptionTier?: string;
}

interface PaymentData {
  payment: {
    id: string;
    amount: number;
    currency: string;
    qrCode: string;
    solana_pay_url?: string;
    network: string;
    status: string;
  };
  package: {
    credits: number;
  };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const USD_TO_AED = 3.67;

const PLAN_FEATURES: Record<string, string[]> = {
  starter: [
    "Credits/Month",
    "Full API Access",
    "Payment Links & QR Codes",
    "Advanced Dashboard & Analytics",
    "Email Support",
    "Credits Reset Monthly",
    "Integration Support",
  ],
  growth: [
    "Credits/Month",
    "Full API Access & Webhooks",
    "Custom Payment Pages",
    "Advanced Dashboard & Analytics",
    "Priority Support",
    "Credits Reset Monthly",
    "Bulk Transaction Reports",
  ],
  enterprise: [
    "Credits/Month",
    "Full API Access & Webhooks",
    "White-label Payment Pages",
    "Custom Integration Support",
    "Dedicated Account Manager",
    "Credits Reset Monthly",
    "Advanced Fraud Protection",
    "Custom Reporting & Analytics",
  ],
};

const PAYG_FEATURES = [
  "Buy Credits Anytime",
  "Payment Links & QR Codes",
  "Basic Dashboard Analytics",
  "Email Support",
  "Credits Never Expire",
  "Full API Access",
];

const PLAN_TIERS: Record<string, number> = { starter: 1, growth: 2, enterprise: 3 };

// ─── Crypto Payment Modal ─────────────────────────────────────────────────────

function CryptoPaymentModal({
  payment,
  onClose,
  onSuccess,
  onError,
}: {
  payment: PaymentData;
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [status, setStatus] = useState<"pending" | "completed" | "failed" | "expired">("pending");
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    let active = true;

    const poll = async () => {
      if (!active || status !== "pending") return;
      try {
        const res = await paymentsAPI.getPayment(payment.payment.id);
        if (!active) return;
        const s = res.data?.data?.payment?.status;
        if (s === "COMPLETED") {
          setStatus("completed");
          setTimeout(() => { if (active) onSuccess(); }, 2000);
        } else if (s === "FAILED") {
          setStatus("failed");
          onError("Payment verification failed");
        }
      } catch {}
    };

    poll();
    const interval = setInterval(poll, 5000);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (active) { setStatus("expired"); onError("Payment expired"); }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      active = false;
      clearInterval(interval);
      clearInterval(timer);
    };
  }, [payment.payment.id, status, onSuccess, onError]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-[#0f1b3f] to-[#1a2850] rounded-3xl max-w-md w-full shadow-2xl border border-blue-900/50 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-8">
          {status === "pending" && (
            <>
              <h3 className="text-xl font-semibold text-white text-center mb-6">Complete Your Payment</h3>
              <div className="flex justify-center gap-4 mb-8">
                {["≡", "₿", "Ξ"].map((symbol, i) => (
                  <div key={i} className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
                    <span className="text-2xl">{symbol}</span>
                  </div>
                ))}
              </div>
              <div className="text-center mb-4">
                <p className="text-gray-400 text-sm mb-1">Amount</p>
                <div className="text-4xl font-bold text-white">
                  {payment.payment.amount} {payment.payment.currency}
                </div>
              </div>
              <div className="text-center mb-6">
                <p className="text-amber-500 font-medium">Expires in {fmt(timeLeft)}</p>
              </div>
              <div className="flex justify-center mb-6">
                <div className="bg-white p-4 rounded-2xl">
                  <img src={payment.payment.qrCode} alt="Payment QR Code" className="w-48 h-48" />
                </div>
              </div>
              {payment.payment.solana_pay_url && (
                <button
                  onClick={() => window.open(payment.payment.solana_pay_url, "_blank")}
                  className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white py-4 px-6 rounded-xl font-medium"
                >
                  Open in Wallet
                </button>
              )}
              <p className="text-gray-400 text-xs text-center mt-4">Monitoring for payment confirmation...</p>
            </>
          )}

          {status === "completed" && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-500/20 border-2 border-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="h-10 w-10 text-green-400" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">Payment Successful!</h4>
              <p className="text-gray-300">{payment.package.credits} credits have been added to your account.</p>
            </div>
          )}

          {(status === "failed" || status === "expired") && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-red-500/20 border-2 border-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="h-10 w-10 text-red-400" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">
                {status === "expired" ? "Payment Expired" : "Payment Failed"}
              </h4>
              <p className="text-gray-300 mb-6">
                {status === "expired" ? "The payment window has expired. Please try again." : "The payment could not be verified. Please try again."}
              </p>
              <button onClick={onClose} className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl">
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function PlansPage() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [isPurchasing, setIsPurchasing] = useState(false);
  const [customCredits, setCustomCredits] = useState(5);
  const [creditPackages, setCreditPackages] = useState<CreditPackage[]>([]);
  const [isLoadingPricing, setIsLoadingPricing] = useState(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<"usd" | "aed">("usd");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const formatPrice = (usdPrice: number) => {
    if (selectedCurrency === "aed") return `${(usdPrice * USD_TO_AED).toFixed(2)} د.إ`;
    return `$${usdPrice}`;
  };

  const fetchPricingData = useCallback(async () => {
    setIsLoadingPricing(true);
    try {
      const [plansRes, pricingRes] = await Promise.all([
        subscriptionAPI.getPublicPlans(),
        subscriptionAPI.getPublicCreditPricing(),
      ]);

      const plans: CreditPackage[] = plansRes.data.data.plans
        .filter((p: Record<string, unknown>) => p.isMonthly)
        .map((p: Record<string, unknown>) => ({
          id: p.name,
          name: p.displayName,
          credits: p.credits,
          price: p.price,
          pricePerCredit: (p.price as number) / (p.credits as number),
          popular: p.name === "starter",
          description: p.description,
          savings: "Monthly Subscription",
          isMonthly: true,
          allowsApiKey: true,
        }));

      const pricing: CreditPackage[] = pricingRes.data.data.pricings.map((p: Record<string, unknown>) => ({
        id: p.name,
        name: p.displayName,
        credits: "Custom",
        price: "Variable",
        pricePerCredit: p.pricePerCredit as number,
        popular: false,
        description: (p.description as string) || `$${p.pricePerCredit} per credit`,
        isCustom: true,
        isMonthly: false,
        allowsApiKey: true,
        minCredits: p.minCredits as number,
        maxCredits: p.maxCredits as number,
        allowedFor: p.allowedFor as string,
        subscriptionTier: p.subscriptionTier as string,
      }));

      setCreditPackages([...plans, ...pricing]);
    } catch {
      showToast("Failed to load pricing information", "error");
    } finally {
      setIsLoadingPricing(false);
    }
  }, []);

  useEffect(() => { fetchPricingData(); }, [fetchPricingData]);

  const refreshUser = async () => {
    try {
      const res = await authAPI.getProfile();
      if (res.data?.data) dispatch(updateUser(res.data.data));
    } catch {}
  };

  const handleSubscribeMonthly = async (planName: string) => {
    setIsPurchasing(true);
    try {
      const res = await authAPI.subscribeMonthly(planName, selectedCurrency);
      if (res.data?.success) window.location.href = res.data.data.sessionUrl;
      else showToast("Failed to start subscription", "error");
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      showToast(err.response?.data?.error || "Failed to start subscription", "error");
    } finally {
      setIsPurchasing(false);
    }
  };

  const handlePurchaseCredits = async (packageId: string, method: "stripe" | "crypto") => {
    setIsPurchasing(true);
    try {
      const pkg = creditPackages.find((p) => p.id === packageId);
      const requestData: Record<string, unknown> = { package: packageId };

      if (pkg?.isCustom) {
        const min = pkg.minCredits || 5;
        const max = pkg.maxCredits || 1000;
        if (customCredits < min || customCredits > max) {
          showToast(`Credits must be between ${min} and ${max}`, "error");
          setIsPurchasing(false);
          return;
        }
        requestData.credits = customCredits;
      }

      if (method === "crypto") {
        requestData.network = "SOL";
        const res = await creditsAPI.purchaseCreditsWithCrypto(requestData);
        if (res.data?.success) {
          setPaymentData(res.data.data);
          setShowPaymentDialog(true);
        } else {
          showToast("Failed to initiate crypto payment", "error");
        }
      } else {
        requestData.currency = selectedCurrency;
        const res = await creditsAPI.purchaseCredits(requestData);
        if (res.data?.success) window.location.href = res.data.data.sessionUrl;
        else showToast("Failed to initiate payment", "error");
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      showToast(err.response?.data?.error || "Failed to process payment", "error");
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your subscription?")) return;
    try {
      const res = await authAPI.cancelSubscription();
      if (res.data?.success) {
        showToast(res.data.message || "Subscription cancelled");
        await refreshUser();
      } else {
        showToast("Failed to cancel subscription", "error");
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      showToast(err.response?.data?.error || "Failed to cancel subscription", "error");
    }
  };

  const handleReactivateSubscription = async () => {
    try {
      const res = await authAPI.reactivateSubscription();
      if (res.data?.success) {
        showToast(res.data.message || "Subscription reactivated");
        await refreshUser();
      } else {
        showToast("Failed to reactivate subscription", "error");
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      showToast(err.response?.data?.error || "Failed to reactivate subscription", "error");
    }
  };

  const isMonthlySubscriber =
    ["STARTER", "GROWTH", "ENTERPRISE"].includes(user?.subscriptionTier || "") &&
    user?.subscriptionStatus === "ACTIVE";

  const currentTierLevel = PLAN_TIERS[user?.subscriptionTier?.toLowerCase() || ""] || 0;

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-white shadow-lg ${toast.type === "error" ? "bg-red-600" : "bg-green-600"}`}>
          {toast.msg}
        </div>
      )}

      {/* Hero */}
      <div className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border-2 border-cyan-500/20 rounded-2xl p-8">
        <div className="text-center max-w-4xl mx-auto">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-4 rounded-2xl border border-cyan-500/30">
              <Zap className="h-12 w-12 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Plans & Pricing
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)] mb-8 max-w-2xl mx-auto">
            Choose the plan that fits your business. Scale up or down anytime.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { icon: TrendingUp, color: "cyan", text: "Scale with your growth" },
              { icon: Shield, color: "blue", text: "Secure & non-custodial" },
              { icon: Rocket, color: "purple", text: "Quick & easy setup" },
            ].map(({ icon: Icon, color, text }) => (
              <div key={text} className={`flex items-center justify-center gap-2 bg-[var(--color-bg-secondary)] rounded-lg p-3 border border-${color}-500/20`}>
                <Icon className={`h-5 w-5 text-${color}-400`} />
                <span className="text-sm text-[var(--color-text-secondary)]">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Current Plan Banner */}
      {(user?.subscriptionStatus === "ACTIVE" || user?.subscriptionStatus === "TRIALING" || user?.cancelAtPeriodEnd) && (
        <div className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border-2 border-cyan-500/50 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Package className="h-6 w-6 text-cyan-400" />
                <h3 className="text-lg font-semibold text-cyan-300">
                  Current Plan: {user?.subscriptionTier?.charAt(0)}{user?.subscriptionTier?.slice(1).toLowerCase()}
                </h3>
                {user?.subscriptionStatus === "TRIALING" && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-500/50">
                    Free Trial
                  </span>
                )}
                {user?.cancelAtPeriodEnd && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-900/30 text-orange-400 border border-orange-500/50">
                    Cancels Soon
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Status</p>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">
                    {user?.subscriptionStatus === "TRIALING" ? "In Trial" : "Active"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">Credits</p>
                  <p className="text-sm font-medium text-cyan-300">
                    {user?.transactionCredits || 0} / {user?.monthlyCredits || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {user?.subscriptionStatus === "TRIALING" ? "Trial Ends" : "Next Billing"}
                  </p>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">
                    {user?.trialEndsAt
                      ? new Date(user.trialEndsAt).toLocaleDateString()
                      : user?.currentPeriodEnd
                      ? new Date(user.currentPeriodEnd).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col space-y-2 min-w-[140px]">
              {user?.cancelAtPeriodEnd ? (
                <button
                  onClick={handleReactivateSubscription}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reactivate
                </button>
              ) : (
                <button
                  onClick={handleCancelSubscription}
                  className="px-4 py-2 bg-red-600/80 text-white rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Cancel Plan
                </button>
              )}
            </div>
          </div>
          {user?.cancelAtPeriodEnd && (
            <div className="mt-4 bg-orange-900/20 border border-orange-500/30 rounded-lg p-3">
              <p className="text-sm text-orange-300">
                Your plan will remain active until{" "}
                <strong>{user?.currentPeriodEnd ? new Date(user.currentPeriodEnd).toLocaleDateString() : "end of period"}</strong>.
                You can reactivate anytime before then.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Currency Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex bg-[var(--color-bg-secondary)] rounded-lg p-1 border border-[var(--color-border-primary)]">
          {(["usd", "aed"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCurrency(c)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                selectedCurrency === c
                  ? "bg-cyan-600 text-white shadow-lg"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {c === "usd" ? "USD ($)" : "AED (د.إ)"}
            </button>
          ))}
        </div>
      </div>

      {isLoadingPricing ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mx-auto" />
          <p className="text-[var(--color-text-muted)] mt-2">Loading pricing plans...</p>
        </div>
      ) : (
        <>
          {/* Monthly Plans */}
          {creditPackages.some((p) => p.isMonthly) && (
            <div>
              <h2 className="text-xl font-semibold text-cyan-300 mb-2">Monthly Subscription Plans</h2>
              <p className="text-sm text-[var(--color-text-muted)] mb-6">
                Best value for high-volume merchants. Includes full API access and auto-renewing credits.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {creditPackages
                  .filter((p) => p.isMonthly)
                  .map((pkg) => {
                    const isCurrentPlan =
                      pkg.id.toUpperCase() === user?.subscriptionTier &&
                      (user?.subscriptionStatus === "ACTIVE" || user?.subscriptionStatus === "TRIALING");
                    const thisTier = PLAN_TIERS[pkg.id.toLowerCase()] || 0;
                    const isUpgrade = thisTier > currentTierLevel && (user?.subscriptionStatus === "ACTIVE" || user?.subscriptionStatus === "TRIALING");
                    const features = (PLAN_FEATURES[pkg.id] || []).map((f) =>
                      f === "Credits/Month" ? `${pkg.credits} ${f}` : f
                    );

                    return (
                      <div
                        key={pkg.id}
                        className={`relative bg-gradient-to-br from-[var(--color-bg-card)] to-[var(--color-bg-secondary)] border-2 rounded-xl p-6 flex flex-col transition-transform hover:scale-[1.02] ${
                          isCurrentPlan
                            ? "border-green-500 shadow-lg shadow-green-500/20"
                            : pkg.popular
                            ? "border-cyan-500 shadow-lg shadow-cyan-500/20"
                            : "border-[var(--color-border-primary)]"
                        }`}
                      >
                        {isCurrentPlan ? (
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                              Current Plan
                            </span>
                          </div>
                        ) : pkg.popular && !isUpgrade ? (
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                              Most Popular
                            </span>
                          </div>
                        ) : null}

                        <div className="text-center mb-6">
                          <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">{pkg.name}</h3>
                          <div>
                            <span className="text-3xl font-bold text-cyan-400">{formatPrice(pkg.price as number)}</span>
                            <span className="text-[var(--color-text-muted)]">/month</span>
                          </div>
                          <p className="text-sm text-[var(--color-text-muted)] mt-2">{pkg.description}</p>
                        </div>

                        <ul className="space-y-2 mb-6 flex-1">
                          {features.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                              <Check className="h-4 w-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                              {f}
                            </li>
                          ))}
                        </ul>

                        <div className="space-y-3">
                          {isCurrentPlan ? (
                            <div className="w-full py-3 rounded-lg bg-green-600/20 border-2 border-green-500/50 text-green-400 flex items-center justify-center gap-2">
                              <Check className="h-5 w-5" />
                              <span className="font-bold">Your Current Plan</span>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => handleSubscribeMonthly(pkg.id)}
                                disabled={isPurchasing}
                                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                                  isUpgrade
                                    ? "bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-700 hover:to-red-700"
                                    : pkg.popular
                                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-700 hover:to-blue-700"
                                    : "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card)] border border-[var(--color-border-primary)]"
                                } disabled:opacity-50 flex items-center justify-center gap-2`}
                              >
                                {isPurchasing ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                                ) : (
                                  <CreditCard className="h-4 w-4" />
                                )}
                                Pay with Card
                              </button>
                              <button
                                onClick={() => handlePurchaseCredits(pkg.id, "crypto")}
                                disabled={isPurchasing}
                                className="w-full py-3 px-4 rounded-lg font-medium bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                              >
                                {isPurchasing ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                                ) : (
                                  <Wallet className="h-4 w-4" />
                                )}
                                Pay with Crypto
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Pay-As-You-Go */}
          {creditPackages.some((p) => !p.isMonthly) && (
            <div>
              <h2 className="text-xl font-semibold text-cyan-300 mb-2">Pay-As-You-Go Credits</h2>
              <p className="text-sm text-[var(--color-text-muted)] mb-6">
                Buy credits as needed. Credits never expire.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {creditPackages
                  .filter((p) => !p.isMonthly)
                  .filter((p) => {
                    if (p.allowedFor === "MONTHLY_ONLY" && !isMonthlySubscriber) return false;
                    if (p.allowedFor === "PAYASYOUGO_ONLY" && isMonthlySubscriber) return false;
                    return true;
                  })
                  .map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`relative bg-[var(--color-bg-card)] border-2 rounded-xl p-6 flex flex-col transition-transform hover:scale-[1.02] ${
                        pkg.popular ? "border-cyan-500" : "border-[var(--color-border-primary)]"
                      }`}
                    >
                      {pkg.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <div className="bg-cyan-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            Most Popular
                          </div>
                        </div>
                      )}

                      <div className="text-center mb-4">
                        <h3 className="text-lg font-semibold text-cyan-300">{pkg.name}</h3>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">{pkg.description}</p>
                      </div>

                      {pkg.isCustom ? (
                        <div className="mb-4 text-center">
                          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
                            Number of Credits
                          </label>
                          <input
                            type="number"
                            min={pkg.minCredits}
                            max={pkg.maxCredits}
                            value={customCredits}
                            onChange={(e) => setCustomCredits(parseInt(e.target.value) || pkg.minCredits || 5)}
                            className="w-full px-3 py-2 border border-[var(--color-border-primary)] rounded-lg bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] focus:ring-2 focus:ring-cyan-500 text-center"
                          />
                          <p className="text-xs text-[var(--color-text-muted)] mt-1">
                            Min: {pkg.minCredits} — Max: {pkg.maxCredits}
                          </p>
                          <div className="mt-2">
                            <span className="text-3xl font-bold text-cyan-300">
                              {formatPrice(customCredits * pkg.pricePerCredit)}
                            </span>
                            <p className="text-xs text-cyan-400 font-semibold">{formatPrice(pkg.pricePerCredit)}/credit</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center mb-4">
                          <span className="text-3xl font-bold text-cyan-300">{formatPrice(pkg.price as number)}</span>
                          <p className="text-sm text-[var(--color-text-muted)]">{pkg.credits} credits • one-time</p>
                        </div>
                      )}

                      <ul className="space-y-2 mb-4 flex-1">
                        {PAYG_FEATURES.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                            <Check className="h-4 w-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                      </ul>

                      {pkg.allowsApiKey && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 mb-3">
                          Full API Access
                        </span>
                      )}

                      <div className="space-y-2">
                        <button
                          onClick={() => handlePurchaseCredits(pkg.id, "stripe")}
                          disabled={isPurchasing}
                          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                            pkg.popular
                              ? "bg-cyan-600 text-white hover:bg-cyan-700"
                              : "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card)] border border-[var(--color-border-primary)]"
                          } disabled:opacity-50 flex items-center justify-center gap-2`}
                        >
                          {isPurchasing ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" /> : <CreditCard className="h-4 w-4" />}
                          Pay with Card
                        </button>
                        <button
                          onClick={() => handlePurchaseCredits(pkg.id, "crypto")}
                          disabled={isPurchasing}
                          className="w-full py-3 px-4 rounded-lg font-medium bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isPurchasing ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" /> : <Wallet className="h-4 w-4" />}
                          Pay with Crypto
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* How Credits Work */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-2">How Credits Work</h3>
            <ul className="text-sm text-[var(--color-text-secondary)] space-y-1">
              <li>• 1 credit = 1 payment link created</li>
              <li>• Monthly subscription credits reset each billing period</li>
              <li>• Pay-as-you-go credits never expire</li>
              <li>• Card payments processed securely via Stripe; crypto payments are non-custodial</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Feature Comparison */}
      <div className="bg-gradient-to-br from-[var(--color-bg-card)] to-[var(--color-bg-secondary)] rounded-2xl p-8 border border-[var(--color-border-primary)]">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-8">All Plans Include</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Shield, color: "cyan", title: "Non-Custodial", desc: "Funds go directly to your wallet. No third-party holds your money." },
            { icon: Zap, color: "blue", title: "Instant Payments", desc: "Real-time blockchain confirmations with automatic status updates." },
            { icon: TrendingUp, color: "purple", title: "Analytics", desc: "Track revenue, monitor transactions, and export data." },
            { icon: Rocket, color: "pink", title: "Multi-Chain", desc: "Accept SOL, ETH, BNB, BTC, TRX, USDC, and USDT." },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="text-center">
              <div className={`bg-gradient-to-br from-${color}-500/20 to-${color}-500/10 p-4 rounded-xl border border-${color}-500/30 inline-block mb-4`}>
                <Icon className={`h-8 w-8 text-${color}-400`} />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">{title}</h3>
              <p className="text-sm text-[var(--color-text-muted)]">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-[var(--color-bg-card)] rounded-2xl p-8 border border-[var(--color-border-primary)]">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-8">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-6">
          {[
            { q: "What happens to unused monthly credits?", a: "Unused monthly credits expire at the end of the billing period and are replaced with a fresh allocation." },
            { q: "Can I cancel my subscription anytime?", a: "Yes. You can cancel at any time and your subscription will remain active until the end of the current billing period." },
            { q: "Do pay-as-you-go credits expire?", a: "No. Pay-as-you-go credits never expire and are carried over indefinitely." },
            { q: "Can I upgrade my plan?", a: "Yes. Upgrading takes effect immediately and you'll be billed the difference for the remaining period." },
          ].map(({ q, a }) => (
            <div key={q}>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">{q}</h3>
              <p className="text-[var(--color-text-muted)]">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Crypto Modal */}
      {showPaymentDialog && paymentData && (
        <CryptoPaymentModal
          payment={paymentData}
          onClose={() => { setShowPaymentDialog(false); setPaymentData(null); }}
          onSuccess={async () => {
            setShowPaymentDialog(false);
            setPaymentData(null);
            showToast("Payment completed! Credits added to your account.");
            await refreshUser();
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
    </div>
  );
}
