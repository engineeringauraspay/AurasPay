"use client";

import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowLeft, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";

function VirtualCardDemo() {
  return (
    <div className="relative w-[340px] h-[210px] rounded-2xl overflow-hidden select-none shadow-2xl">
      {/* Card background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)",
        }}
      />

      {/* Decorative circles */}
      <div
        className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-20"
        style={{ background: "var(--color-primary)" }}
      />
      <div
        className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full opacity-10"
        style={{ background: "var(--color-accent)" }}
      />

      {/* Shimmer line */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-30"
        style={{ background: "linear-gradient(90deg, transparent, var(--color-primary), transparent)" }}
      />

      {/* Card content */}
      <div className="relative z-10 flex flex-col justify-between h-full p-6">
        {/* Top row: logo + contactless icon */}
        <div className="flex items-start justify-between">
          <Image
            src="/auraspaylogo.png"
            alt="AurasPay"
            width={90}
            height={28}
            className="object-contain brightness-0 invert"
          />
          <Wifi className="w-5 h-5 text-white/60 rotate-90" />
        </div>

        {/* Chip */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-7 rounded-md bg-gradient-to-br from-yellow-300 to-yellow-500 opacity-80 flex items-center justify-center">
            <div className="w-6 h-4 rounded-sm border border-yellow-700/40 grid grid-cols-2 gap-px p-0.5">
              <div className="bg-yellow-600/60 rounded-[1px]" />
              <div className="bg-yellow-600/60 rounded-[1px]" />
              <div className="bg-yellow-600/60 rounded-[1px]" />
              <div className="bg-yellow-600/60 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Bottom row: card number + network */}
        <div className="space-y-1">
          <p className="text-white/50 text-xs tracking-[0.2em] font-mono">
            •••• •••• •••• 4242
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-white/30 text-[9px] uppercase tracking-widest">Card Holder</p>
              <p className="text-white/70 text-xs font-medium tracking-wide">DEMO USER</p>
            </div>
            <div className="flex items-center gap-0.5">
              <div className="w-6 h-6 rounded-full bg-red-500/80" />
              <div className="w-6 h-6 rounded-full bg-yellow-400/80 -ml-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyCardsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      {/* Virtual card demo */}
      <div className="mb-10 relative">
        <div
          className="absolute inset-0 blur-3xl opacity-20 scale-75"
          style={{ background: "var(--color-primary)" }}
        />
        <VirtualCardDemo />
      </div>

      {/* Badge */}
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)] text-xs font-medium mb-4">
        <Sparkles className="w-3 h-3" />
        Coming Soon
      </div>

      <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] mb-3">
        Virtual Cards
      </h1>

      <p className="text-[var(--color-text-muted)] text-base sm:text-lg max-w-md mb-2">
        Issue virtual crypto debit cards linked to your AurasPay wallets.
      </p>
      <p className="text-[var(--color-text-muted)] text-sm max-w-sm mb-10">
        Spend your crypto anywhere, instantly — we&apos;re building it now.
      </p>

      {/* Feature preview pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {[
          "Instant issuance",
          "Multi-currency",
          "Freeze & unfreeze",
          "Spending limits",
          "Real-time notifications",
        ].map((f) => (
          <span
            key={f}
            className="px-3 py-1 rounded-full text-xs bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] text-[var(--color-text-secondary)]"
          >
            {f}
          </span>
        ))}
      </div>

      <Link href="/dashboard">
        <Button variant="outline" size="sm" className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
}
