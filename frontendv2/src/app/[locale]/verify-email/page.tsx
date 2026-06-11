"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { authAPI } from "@/services/api";
import { checkAuthStatus } from "@/store/slices/authSlice";
import { AppDispatch } from "@/store/store";

type State = "idle" | "verifying" | "success" | "error";

function OtpInput({
  digits,
  onChange,
}: {
  digits: string[];
  onChange: (d: string[]) => void;
}) {
  const refs = Array.from({ length: 6 }, () => useRef<HTMLInputElement>(null));

  const handle = (i: number, val: string) => {
    const n = val.replace(/\D/g, "");
    if (n.length > 1) {
      const next = [...digits];
      n.slice(0, 6).split("").forEach((d, j) => { if (i + j < 6) next[i + j] = d; });
      onChange(next);
      refs[Math.min(i + n.length, 5)].current?.focus();
    } else {
      const next = [...digits]; next[i] = n; onChange(next);
      if (n && i < 5) refs[i + 1].current?.focus();
    }
  };

  const kd = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs[i - 1].current?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs[i - 1].current?.focus();
    if (e.key === "ArrowRight" && i < 5) refs[i + 1].current?.focus();
  };

  const paste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...digits]; p.split("").forEach((d, i) => { next[i] = d; });
    onChange(next); refs[Math.min(p.length, 5)].current?.focus();
  };

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, i) => (
        <input key={i} ref={refs[i]} type="text" inputMode="numeric" maxLength={6} value={d}
          onChange={(e) => handle(i, e.target.value)} onKeyDown={(e) => kd(i, e)} onPaste={paste}
          className="w-11 h-14 text-center text-2xl font-bold rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
        />
      ))}
    </div>
  );
}

function VerifyEmailContent() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirect = async (jwt?: string) => {
    if (jwt) localStorage.setItem("token", jwt);
    await dispatch(checkAuthStatus());
    router.push("/dashboard");
  };

  useEffect(() => {
    if (!token) return;
    setState("verifying");
    authAPI.verifyEmailByToken(token)
      .then(async (res) => {
        setState("success");
        setTimeout(() => redirect(res.data.data?.token), 2000);
      })
      .catch((err) => {
        setState("error");
        const d = err.response?.data;
        if (d?.expired) setErrorMsg("Link expired. Request a new one by logging in.");
        else if (d?.alreadyVerified) setErrorMsg("Already verified. You can log in now.");
        else setErrorMsg(d?.error ?? "Verification failed.");
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length !== 6) { setErrorMsg("Enter all 6 digits."); return; }
    if (!email) { setErrorMsg("Enter your email address."); return; }
    setIsSubmitting(true); setErrorMsg("");
    try {
      const res = await authAPI.verifyEmailByCode(email, code);
      setState("success");
      setTimeout(() => redirect(res.data.data?.token), 1500);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string; rateLimited?: boolean; expired?: boolean; attemptsRemaining?: number; resetAt?: string } } };
      const d = e.response?.data;
      if (d?.rateLimited) {
        const mins = Math.ceil((new Date(d.resetAt!).getTime() - Date.now()) / 60000);
        setErrorMsg(`Too many attempts. Try again in ${mins} minute${mins !== 1 ? "s" : ""}.`);
      } else if (d?.expired) {
        setErrorMsg("Code expired. Request a new verification email.");
      } else {
        setErrorMsg(d?.error ?? "Invalid code.");
        if (d?.attemptsRemaining !== undefined) setAttemptsLeft(d.attemptsRemaining);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (state === "success") {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Email Verified!</h2>
          <p className="text-[var(--color-text-muted)] text-sm">Redirecting to dashboard...</p>
          <Link href="/dashboard" className="block text-sm text-[var(--color-primary)] hover:underline">
            Go now →
          </Link>
        </div>
      </div>
    );
  }

  if (state === "verifying" && token) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md text-center space-y-4">
          <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[var(--color-text-muted)] text-sm">Verifying your email...</p>
        </div>
      </div>
    );
  }

  if (state === "error" && token) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-error)]/10 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-[var(--color-error)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Verification Failed</h2>
          <p className="text-[var(--color-text-muted)] text-sm">{errorMsg}</p>
          <Link href="/login" className="block py-2.5 bg-[var(--color-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/90 transition-colors">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-1">Verify your email</h2>
          <p className="text-[var(--color-text-muted)] text-sm">Enter your email and the 6-digit code we sent you</p>
        </div>

        <form onSubmit={handleCode} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">Email address</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="your@email.com"
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--color-text-secondary)] text-center">Verification code</p>
            <OtpInput digits={digits} onChange={setDigits} />
          </div>

          {errorMsg && (
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3">
              <p className="text-[var(--color-error)] text-xs text-center">{errorMsg}</p>
              {attemptsLeft !== null && attemptsLeft > 0 && (
                <p className="text-xs text-center text-[var(--color-text-muted)] mt-1">{attemptsLeft} attempt{attemptsLeft !== 1 ? "s" : ""} remaining</p>
              )}
            </div>
          )}

          <button
            type="submit" disabled={isSubmitting || digits.join("").length !== 6}
            className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--color-text-muted)] mt-5">
          <Link href="/login" className="text-[var(--color-primary)] hover:underline">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
