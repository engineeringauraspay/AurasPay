"use client";

import Link from "next/link";
import {
  CreditCard,
  Zap,
  Shield,
  TrendingUp,
  CheckCircle,
  ExternalLink,
  Sparkles,
  QrCode,
  Wallet,
  Globe,
} from "lucide-react";

const FEATURES = [
  { icon: CreditCard, title: "Instant Payments", description: "Accept crypto payments instantly with real-time confirmation on the blockchain.", color: "from-purple-500 to-pink-500" },
  { icon: Zap, title: "Lightning Fast", description: "Process transactions in seconds, not minutes. Built on high-performance networks.", color: "from-cyan-500 to-blue-500" },
  { icon: Shield, title: "Non-Custodial", description: "Funds go directly to your wallet. No intermediaries, no delays, full control.", color: "from-green-500 to-emerald-500" },
  { icon: QrCode, title: "QR Code Support", description: "Generate QR codes instantly for in-person payments. No extra hardware needed.", color: "from-orange-500 to-red-500" },
  { icon: TrendingUp, title: "Analytics Built-In", description: "Track sales, monitor trends, and export transaction data in real-time.", color: "from-indigo-500 to-purple-500" },
  { icon: Wallet, title: "Multi-Chain", description: "Support SOL, ETH, BNB, BTC, TRX, USDC, and USDT from one app.", color: "from-yellow-500 to-orange-500" },
];

const BENEFITS = [
  "Zero chargebacks with blockchain transactions",
  "Instant settlement to your wallet",
  "Global reach with cryptocurrency",
  "Simple integration with your business",
];

export default function POSPage() {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-500/10 border border-purple-500/20 rounded-2xl p-8 sm:p-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="text-sm font-medium text-purple-300">Mobile POS App</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--color-text-primary)] leading-tight">
              Accept Crypto Payments Anywhere
            </h1>

            <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed">
              Turn your phone into a crypto point-of-sale terminal. Accept payments from any wallet, on any chain, with zero setup.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4 items-start">
              <a
                href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
              >
                <img
                  src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                  alt="Get it on Google Play"
                  className="h-16 sm:h-20"
                />
              </a>

              <Link
                href="/dashboard/create-payment"
                className="inline-flex items-center justify-center gap-2 bg-[var(--color-bg-card)] text-[var(--color-text-primary)] px-8 py-4 rounded-xl font-semibold hover:bg-[var(--color-bg-secondary)] transition-all border border-[var(--color-border-primary)]"
              >
                Try Web Version
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl blur-3xl opacity-20 animate-pulse" />
            <div className="relative bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-3xl p-4 shadow-2xl">
              <img
                src="https://iili.io/fzB8pn9.jpg"
                alt="Auras Pay POS App"
                className="w-full h-auto rounded-2xl shadow-2xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div>
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-4">
            Everything You Need to Accept Crypto
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
            Built for merchants who want simplicity without sacrificing power.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl p-6 hover:border-[var(--color-border-focus)] transition-all hover:shadow-lg hover:-translate-y-1"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">{feature.title}</h3>
              <p className="text-[var(--color-text-muted)] leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Benefits */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-2xl p-8 sm:p-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-6">
              Why Merchants Choose AURAS Pay POS
            </h2>
            <p className="text-[var(--color-text-secondary)] text-lg mb-8 leading-relaxed">
              Join thousands of merchants worldwide who have eliminated payment friction and boosted revenue with crypto.
            </p>
            <div className="space-y-4">
              {BENEFITS.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[var(--color-text-secondary)]">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-8 text-center">
            <div className="text-5xl font-bold text-purple-400 mb-2">0%</div>
            <p className="text-[var(--color-text-muted)] mb-6">Chargeback Rate</p>
            <div className="text-5xl font-bold text-cyan-400 mb-2">&lt;3s</div>
            <p className="text-[var(--color-text-muted)] mb-6">Average Confirmation</p>
            <div className="text-5xl font-bold text-green-400 mb-2">7</div>
            <p className="text-[var(--color-text-muted)]">Supported Cryptocurrencies</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-2xl p-8 sm:p-12 text-center">
        <Globe className="h-12 w-12 text-white/80 mx-auto mb-4" />
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Start Accepting Crypto Today
        </h2>
        <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
          Download the app or use the web version — it&apos;s free to get started.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80 transition-opacity"
          >
            <img
              src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
              alt="Get it on Google Play"
              className="h-16 sm:h-20"
            />
          </a>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
