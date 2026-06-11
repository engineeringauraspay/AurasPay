"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { LoginForm } from "../../components";
import { useLogin } from "./hooks";
import { LoginBackground } from "./components";

// ─── OTP Input Screen ─────────────────────────────────────────────────────────

function TwoFactorScreen({
  email,
  isLoading,
  error,
  onVerify,
  onResend,
  onBack,
}: {
  email: string | null;
  isLoading: boolean;
  error: string | null;
  onVerify: (code: string) => void;
  onResend: () => Promise<{ success: boolean; error?: string } | undefined>;
  onBack: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Start 60s cooldown on mount (code was already sent at login time)
  useEffect(() => {
    setResendCooldown(60);
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // digits only
    const next = [...digits];
    next[index] = value.slice(-1); // keep last char
    setDigits(next);

    // Auto-advance
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 filled
    if (value && next.every((d) => d !== "")) {
      onVerify(next.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      const code = digits.join("");
      if (code.length === 6) onVerify(code);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = Array(6).fill("");
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) onVerify(pasted);
  };

  const handleResend = useCallback(async () => {
    setResendMsg(null);
    const result = await onResend();
    if (result?.success === false) {
      setResendMsg(result.error || "Failed to resend code");
    } else {
      setResendMsg("A new code has been sent to your email.");
      setResendCooldown(60);
      setDigits(Array(6).fill(""));
      inputRefs.current[0]?.focus();
    }
  }, [onResend]);

  const handleSubmit = () => {
    const code = digits.join("");
    if (code.length === 6) onVerify(code);
  };

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-6 shadow-xl">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-purple-500/20 mb-4">
          <svg className="w-7 h-7 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Two-Factor Authentication</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          We sent a 6-digit code to
        </p>
        {email && (
          <p className="text-sm font-medium text-purple-400 mt-0.5">{email}</p>
        )}
      </div>

      {/* 6-digit OTP boxes */}
      <div className="flex justify-center gap-2 mb-5" onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={d}
            autoFocus={i === 0}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className={`w-11 h-13 text-center text-xl font-bold border rounded-lg bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] transition-colors focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 ${
              d ? "border-purple-500" : "border-[var(--color-border-primary)]"
            }`}
            style={{ height: "3.25rem" }}
          />
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3 mb-4">
          <p className="text-[var(--color-error)] text-xs text-center">{error}</p>
        </div>
      )}

      {/* Resend message */}
      {resendMsg && (
        <p className={`text-xs text-center mb-3 ${resendMsg.includes("sent") ? "text-green-400" : "text-red-400"}`}>
          {resendMsg}
        </p>
      )}

      {/* Verify button */}
      <button
        onClick={handleSubmit}
        disabled={isLoading || digits.join("").length < 6}
        className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors text-sm"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Verifying...
          </span>
        ) : (
          "Verify & Sign In"
        )}
      </button>

      {/* Resend + Back */}
      <div className="mt-4 flex flex-col items-center gap-2">
        {resendCooldown > 0 ? (
          <p className="text-xs text-[var(--color-text-muted)]">
            Resend code in <span className="text-purple-400 font-medium">{resendCooldown}s</span>
          </p>
        ) : (
          <button
            onClick={handleResend}
            className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
          >
            Resend verification code
          </button>
        )}
        <button
          onClick={onBack}
          className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
        >
          ← Back to login
        </button>
      </div>
    </div>
  );
}

// ─── Main Layout ──────────────────────────────────────────────────────────────

export function LoginLayout() {
  const {
    isLoading,
    error,
    twoFactorPending,
    twoFactorEmail,
    onSubmit,
    handleGoogleLogin,
    onVerifyTwoFactor,
    onResendCode,
    onBackToLogin,
  } = useLogin();

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4 relative overflow-hidden">
      <LoginBackground />

      <div className="relative w-full max-w-md z-10">
        {twoFactorPending ? (
          <TwoFactorScreen
            email={twoFactorEmail}
            isLoading={isLoading}
            error={error}
            onVerify={onVerifyTwoFactor}
            onResend={onResendCode}
            onBack={onBackToLogin}
          />
        ) : (
          <LoginForm
            onSubmit={onSubmit}
            isLoading={isLoading}
            error={error}
            onGoogleLogin={handleGoogleLogin}
          />
        )}
      </div>
    </div>
  );
}
