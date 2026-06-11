"use client";

import { Wallet, CheckCircle, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import FormField from "@/components/form-field";
import SettingsSection from "@/components/settings-section";
import { useWalletState } from "./hooks";

const CHAINS = [
  {
    key: "solAddress" as const,
    label: "Solana (SOL / USDC / USDT)",
    placeholder: "Base58 address, e.g. 7xKXtg...",
    hint: "32–44 Base58 characters",
  },
  {
    key: "btcAddress" as const,
    label: "Bitcoin (BTC)",
    placeholder: "Legacy (1...), SegWit (bc1q...) or Taproot (bc1p...)",
    hint: "Legacy, SegWit, or Taproot format",
  },
  {
    key: "ethAddress" as const,
    label: "Ethereum (ETH / USDC / USDT)",
    placeholder: "0x...",
    hint: "0x followed by 40 hex characters",
  },
  {
    key: "bnbAddress" as const,
    label: "BNB Smart Chain",
    placeholder: "0x...",
    hint: "Same format as Ethereum",
  },
  {
    key: "tronAddress" as const,
    label: "Tron (TRX / USDT)",
    placeholder: "T...",
    hint: "Starts with T, 34 characters",
  },
];

export default function WalletContent() {
  const {
    form, setField, errors,
    step, setStep,
    isLoading, saveStatus, errorMsg,
    codeDigits, isVerifying, verifyError,
    inputRefs,
    handleRequest, handleCodeInput, handleCodeKeyDown, handleCodePaste, handleConfirm,
  } = useWalletState();

  if (step === "verify") {
    return (
      <div className="space-y-8">
        <SettingsSection
          title="Verify Wallet Change"
          description="Enter the 6-digit code sent to your email to confirm the wallet update."
          icon={<ShieldCheck className="w-5 h-5" />}
        >
          <div className="flex gap-2 justify-start">
            {codeDigits.map((digit, i) => (
              <input
                key={i}
                ref={inputRefs[i]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeInput(i, e.target.value)}
                onKeyDown={(e) => handleCodeKeyDown(i, e)}
                onPaste={handleCodePaste}
                className="w-11 h-12 text-center text-lg font-semibold rounded-lg border border-[var(--color-border-tertiary)] bg-[var(--color-bg-input)] text-[var(--color-text-primary)] focus:border-[var(--color-primary)]/50 focus:outline-none transition-colors"
              />
            ))}
          </div>

          {verifyError && (
            <p className="flex items-center gap-1.5 text-sm text-[var(--color-error)]">
              <AlertCircle className="w-4 h-4" />
              {verifyError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={() => setStep("form")}
              className="flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isVerifying || codeDigits.join("").length !== 6}
            >
              {isVerifying ? "Verifying…" : "Confirm"}
            </Button>
          </div>
        </SettingsSection>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <SettingsSection
        title="Wallet Addresses"
        description="Set your cryptocurrency wallet addresses. Changes require email verification."
        icon={<Wallet className="w-5 h-5" />}
      >
        <div className="space-y-4">
          {CHAINS.map(({ key, label, placeholder, hint }) => (
            <FormField key={key} label={label}>
              <Input
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setField(key)(e.target.value)}
                errorMessage={errors[key]}
                helperText={!errors[key] ? hint : undefined}
                className="font-mono text-sm"
              />
            </FormField>
          ))}
        </div>

        {errors._general && (
          <p className="flex items-center gap-1.5 text-sm text-[var(--color-error)]">
            <AlertCircle className="w-4 h-4" />
            {errors._general}
          </p>
        )}

        <div className="flex items-center justify-between pt-4">
          <div>
            {saveStatus === "success" && (
              <span className="flex items-center gap-1.5 text-[var(--color-success)] text-sm">
                <CheckCircle className="w-4 h-4" />
                Wallets updated successfully
              </span>
            )}
            {saveStatus === "error" && (
              <span className="flex items-center gap-1.5 text-[var(--color-error)] text-sm">
                <AlertCircle className="w-4 h-4" />
                {errorMsg}
              </span>
            )}
          </div>
          <Button onClick={handleRequest} disabled={isLoading}>
            {isLoading ? "Sending code…" : "Save & Verify"}
          </Button>
        </div>

        <p className="text-[11px] text-[var(--color-text-muted)] mt-2">
          A verification code will be sent to your registered email before changes are applied.
        </p>
      </SettingsSection>
    </div>
  );
}
