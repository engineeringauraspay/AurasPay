"use client";

import Link from "next/link";
import {
  Package,
  Download,
  ExternalLink,
  CheckCircle,
  Code,
  Zap,
  Shield,
  ArrowRight,
  Store,
} from "lucide-react";

const PLUGINS = [
  {
    name: "WooCommerce Plugin",
    description: "Integrate AURAS Pay seamlessly into your WooCommerce store. Accept SOL, ETH, BNB, BTC, TRX, USDC, and USDT directly.",
    icon: Store,
    status: "Available",
    downloadUrl: "https://wordpress.org/plugins/auras-pay-for-woocommerce/",
    docsUrl: "https://wordpress.org/plugins/auras-pay-for-woocommerce/",
    features: [
      "Auto-create payment links for orders",
      "Real-time payment webhook updates",
      "Multi-currency support",
      "QR code checkout display",
    ],
  },
  {
    name: "WordPress Plugin",
    description: "Add a crypto payment button to any WordPress page or post. Works with any theme.",
    icon: Store,
    status: "Available",
    downloadUrl: "https://wordpress.org/plugins/auras-pay/",
    docsUrl: "https://wordpress.org/plugins/auras-pay/",
    features: [
      "Shortcode payment buttons",
      "Gutenberg block support",
      "Customizable UI",
      "Instant confirmation",
    ],
  },
  {
    name: "Shopify App",
    description: "Native Shopify integration for accepting crypto payments at checkout.",
    icon: Package,
    status: "Coming Soon",
    features: [
      "Native checkout integration",
      "Order auto-fulfillment",
      "Multi-currency support",
      "Real-time notifications",
    ],
  },
];

const BENEFITS = [
  {
    icon: Zap,
    title: "Easy Setup",
    description: "Install in minutes with no coding required. Just enter your API key and start accepting payments.",
  },
  {
    icon: Shield,
    title: "Secure by Design",
    description: "Non-custodial — funds go directly to your wallet. No third-party holds your money.",
  },
  {
    icon: Code,
    title: "Developer Friendly",
    description: "Full REST API with webhooks for custom integrations. SDKs and code examples included.",
  },
];

export default function PluginsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Plugins & Integrations</h1>
        <p className="mt-2 text-lg text-[var(--color-text-muted)]">
          Connect AURAS Pay to your existing e-commerce platform in minutes.
        </p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BENEFITS.map((benefit) => (
          <div key={benefit.title} className="p-6 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border-primary)]">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <benefit.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-[var(--color-text-primary)]">{benefit.title}</h3>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">{benefit.description}</p>
          </div>
        ))}
      </div>

      {/* Plugins */}
      <div className="space-y-6">
        {PLUGINS.map((plugin) => {
          const Icon = plugin.icon;
          const isAvailable = plugin.status === "Available";
          return (
            <div key={plugin.name} className="rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] overflow-hidden">
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex-shrink-0">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-[var(--color-text-primary)]">{plugin.name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isAvailable
                            ? "bg-green-500/20 text-green-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {plugin.status}
                      </span>
                    </div>
                    <p className="text-[var(--color-text-muted)] mb-4">{plugin.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                      {plugin.features.map((feature) => (
                        <div key={feature} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-[var(--color-text-secondary)]">{feature}</span>
                        </div>
                      ))}
                    </div>

                    {isAvailable && plugin.downloadUrl ? (
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={plugin.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/20"
                        >
                          <Download className="h-4 w-4" />
                          Download
                          <ArrowRight className="h-4 w-4" />
                        </a>
                        <a
                          href={plugin.docsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] rounded-lg hover:bg-[var(--color-bg-card)] transition-all border border-[var(--color-border-primary)]"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Documentation
                        </a>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-bg-secondary)] text-[var(--color-text-muted)] rounded-lg border border-[var(--color-border-primary)]">
                        Coming Soon — Stay Tuned!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Integration CTA */}
      <div className="rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 p-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-3">Need a Custom Integration?</h2>
        <p className="text-white/90 mb-6 max-w-2xl mx-auto">
          Can&apos;t find a plugin for your platform? Our API documentation has everything you need to build custom integrations.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/dashboard/api-docs"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg"
          >
            <Code className="h-5 w-5" />
            View API Docs
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/dashboard/help"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/20 transition-all border border-white/20"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
