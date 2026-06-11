"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Eye, EyeOff } from "lucide-react";
import { authAPI } from "@/services/api";
import { checkAuthStatus, googleLogin } from "@/store/slices/authSlice";
import { AppDispatch } from "@/store/store";
import SocialLoginButtons from "@/features/auth/components/SocialLoginButtons";

type Step = "form" | "verify";

function OtpInput({
  digits,
  onChange,
}: {
  digits: string[];
  onChange: (digits: string[]) => void;
}) {
  const refs = Array.from({ length: 6 }, () => useRef<HTMLInputElement>(null));

  const handleInput = (i: number, val: string) => {
    const numeric = val.replace(/\D/g, "");
    if (numeric.length > 1) {
      const next = [...digits];
      numeric.slice(0, 6).split("").forEach((d, j) => {
        if (i + j < 6) next[i + j] = d;
      });
      onChange(next);
      refs[Math.min(i + numeric.length, 5)].current?.focus();
    } else {
      const next = [...digits];
      next[i] = numeric;
      onChange(next);
      if (numeric && i < 5) refs[i + 1].current?.focus();
    }
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs[i - 1].current?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs[i - 1].current?.focus();
    if (e.key === "ArrowRight" && i < 5) refs[i + 1].current?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...digits];
    pasted.split("").forEach((d, i) => { next[i] = d; });
    onChange(next);
    refs[Math.min(pasted.length, 5)].current?.focus();
  };

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={d}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className="w-11 h-14 text-center text-2xl font-bold rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
        />
      ))}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const handleGoogleLogin = async (credential: string) => {
    const result = await dispatch(googleLogin(credential));
    if (googleLogin.fulfilled.match(result)) {
      const payload = result.payload;
      if (!("requiresTwoFactor" in payload)) {
        if (!payload.onboardingCompleted) {
          router.push("/onboarding");
        } else {
          router.push("/dashboard");
        }
      }
    }
  };

  const [step, setStep] = useState<Step>("form");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState(Array(6).fill(""));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);

  const passwordValid =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passwordValid) {
      setError("Password does not meet requirements.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms) {
      setError("You must accept the Terms of Use and Privacy Policy.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await authAPI.register(email, password, "mobile-app-bypass");
      if (res.data.data?.requiresEmailVerification) {
        setRegisteredEmail(email);
        setStep("verify");
      } else {
        const token = res.data.data?.token;
        if (token) localStorage.setItem("token", token);
        await dispatch(checkAuthStatus());
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string; details?: { msg: string }[] } } };
      const details = e.response?.data?.details;
      setError(details ? details.map((d) => d.msg).join(". ") : (e.response?.data?.error ?? "Registration failed."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length !== 6) { setVerifyError("Enter all 6 digits."); return; }
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const res = await authAPI.verifyEmailByCode(registeredEmail, code);
      const token = res.data.data?.token;
      if (token) localStorage.setItem("token", token);
      await dispatch(checkAuthStatus());
      router.push("/onboarding");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string; rateLimited?: boolean; expired?: boolean; attemptsRemaining?: number; resetAt?: string } } };
      const data = e.response?.data;
      if (data?.rateLimited) {
        const mins = Math.ceil((new Date(data.resetAt!).getTime() - Date.now()) / 60000);
        setVerifyError(`Too many attempts. Try again in ${mins} minute${mins !== 1 ? "s" : ""}.`);
      } else if (data?.expired) {
        setVerifyError("Code expired. Request a new verification email.");
      } else {
        setVerifyError(data?.error ?? "Invalid code.");
        if (data?.attemptsRemaining !== undefined) setAttemptsLeft(data.attemptsRemaining);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  if (step === "verify") {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md">
          <div className="text-center mb-6">
            <a href="https://auraspay.com" className="inline-block mb-5">
              <Image
                src="/auraspay-official-logo.png"
                alt="AurasPay"
                width={160}
                height={40}
                style={{ height: "auto", width: "160px" }}
                priority
              />
            </a>
            <div className="w-14 h-14 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-1">Check your email</h2>
            <p className="text-[var(--color-text-muted)] text-sm">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-[var(--color-text-primary)]">{registeredEmail}</span>
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs text-center text-[var(--color-text-secondary)]">Enter verification code</p>
              <OtpInput digits={otpDigits} onChange={setOtpDigits} />
            </div>

            {verifyError && (
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3">
                <p className="text-[var(--color-error)] text-xs text-center">{verifyError}</p>
                {attemptsLeft !== null && attemptsLeft > 0 && (
                  <p className="text-xs text-center text-[var(--color-text-muted)] mt-1">
                    {attemptsLeft} attempt{attemptsLeft !== 1 ? "s" : ""} remaining
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying || otpDigits.join("").length !== 6}
              className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isVerifying ? "Verifying..." : "Verify Email"}
            </button>
          </form>

          <p className="text-center text-xs text-[var(--color-text-muted)] mt-5">
            Didn&apos;t receive it?{" "}
            <button
              onClick={() => { setStep("form"); setOtpDigits(Array(6).fill("")); setVerifyError(null); }}
              className="text-[var(--color-primary)] hover:underline"
            >
              Go back
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-8 shadow-xl w-full max-w-md">
        <div className="text-center mb-6">
          <a href="https://auraspay.com" className="inline-block mb-5">
            <Image
              src="/auraspay-official-logo.png"
              alt="AurasPay"
              width={160}
              height={40}
              style={{ height: "auto", width: "160px" }}
              priority
            />
          </a>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-1">Create account</h1>
          <p className="text-[var(--color-text-muted)] text-sm">Start accepting crypto payments today</p>
        </div>

        <SocialLoginButtons onGoogleLogin={handleGoogleLogin} />

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--color-border-secondary)]" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 bg-[var(--color-bg-card)] text-[var(--color-text-muted)]">or sign up with email</span>
          </div>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Create a strong password"
                className="w-full px-3 py-2 pr-10 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">Confirm password</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm your password"
                className="w-full px-3 py-2 pr-10 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg p-3 text-xs text-[var(--color-text-muted)] space-y-1">
            {[
              [password.length >= 8, "At least 8 characters"],
              [/[A-Z]/.test(password), "One uppercase letter"],
              [/[a-z]/.test(password), "One lowercase letter"],
              [/\d/.test(password), "One number"],
            ].map(([ok, label]) => (
              <p key={label as string} className={ok ? "text-green-400" : ""}>
                {ok ? "✓" : "·"} {label as string}
              </p>
            ))}
          </div>

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] text-[var(--color-primary)]"
            />
            <span className="text-xs text-[var(--color-text-muted)]">
              I agree to the{" "}
              <a href="https://auraspay.com/terms-of-use" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">Terms of Use</a>
              {" "}and{" "}
              <a href="https://auraspay.com/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">Privacy Policy</a>
            </span>
          </label>

          {error && (
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3">
              <p className="text-[var(--color-error)] text-xs">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--color-text-muted)] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[var(--color-primary)] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
