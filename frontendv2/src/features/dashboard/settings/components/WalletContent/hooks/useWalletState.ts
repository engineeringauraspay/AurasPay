"use client";

import { useState, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { updateUser } from "@/store/slices/authSlice";
import { authAPI } from "@/services/api";

const SOL_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BTC_RE_LEGACY = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const BTC_RE_SEGWIT = /^bc1q[a-z0-9]{38,58}$/;
const BTC_RE_TAPROOT = /^bc1p[a-z0-9]{58}$/;
const ETH_RE = /^0x[a-fA-F0-9]{40}$/;
const TRX_RE = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

export type WalletStep = "form" | "verify";

export function useWalletState() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [form, setForm] = useState({
    solAddress: (user as Record<string, string> | null)?.walletAddress ?? "",
    btcAddress: (user as Record<string, string> | null)?.btcAddress ?? "",
    ethAddress: (user as Record<string, string> | null)?.ethAddress ?? "",
    bnbAddress: (user as Record<string, string> | null)?.bnbAddress ?? "",
    tronAddress: (user as Record<string, string> | null)?.tronAddress ?? "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<WalletStep>("form");
  const [isLoading, setIsLoading] = useState(false);

  // OTP state
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const setField = (key: keyof typeof form) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = useCallback(() => {
    const errs: Record<string, string> = {};
    if (form.solAddress.trim() && !SOL_RE.test(form.solAddress.trim()))
      errs.solAddress = "Invalid Solana address";
    if (form.btcAddress.trim() && !BTC_RE_LEGACY.test(form.btcAddress.trim()) &&
        !BTC_RE_SEGWIT.test(form.btcAddress.trim()) && !BTC_RE_TAPROOT.test(form.btcAddress.trim()))
      errs.btcAddress = "Invalid Bitcoin address";
    if (form.ethAddress.trim() && !ETH_RE.test(form.ethAddress.trim()))
      errs.ethAddress = "Invalid Ethereum address (0x...)";
    if (form.bnbAddress.trim() && !ETH_RE.test(form.bnbAddress.trim()))
      errs.bnbAddress = "Invalid BNB address (0x...)";
    if (form.tronAddress.trim() && !TRX_RE.test(form.tronAddress.trim()))
      errs.tronAddress = "Invalid Tron address (starts with T, 34 chars)";
    return errs;
  }, [form]);

  const handleRequest = async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const hasAny = Object.values(form).some((v) => v.trim());
    if (!hasAny) {
      setErrors({ _general: "Please enter at least one wallet address" });
      return;
    }

    setIsLoading(true);
    setSaveStatus("idle");
    try {
      await authAPI.requestWalletChange({
        walletAddress: form.solAddress.trim() || null,
        btcAddress: form.btcAddress.trim() || null,
        ethAddress: form.ethAddress.trim() || null,
        bnbAddress: form.bnbAddress.trim() || null,
        tronAddress: form.tronAddress.trim() || null,
      });
      setStep("verify");
      setCodeDigits(["", "", "", "", "", ""]);
      setVerifyError("");
      setTimeout(() => inputRefs[0].current?.focus(), 100);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to send verification code";
      setErrorMsg(msg);
      setSaveStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeInput = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...codeDigits];
    next[index] = digit;
    setCodeDigits(next);
    if (digit && index < 5) inputRefs[index + 1].current?.focus();
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCodeDigits(pasted.split(""));
      inputRefs[5].current?.focus();
    }
  };

  const handleConfirm = async () => {
    const code = codeDigits.join("");
    if (code.length !== 6) return;

    setIsVerifying(true);
    setVerifyError("");
    try {
      const res = await authAPI.updateWallets({ verificationCode: code });
      const updated = res.data.data.user;
      dispatch(updateUser({
        walletAddress: updated.walletAddress,
        btcAddress: updated.btcAddress,
        ethAddress: updated.ethAddress,
        bnbAddress: updated.bnbAddress,
        tronAddress: updated.tronAddress,
      }));
      setStep("form");
      setCodeDigits(["", "", "", "", "", ""]);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Invalid or expired code";
      setVerifyError(msg);
    } finally {
      setIsVerifying(false);
    }
  };

  return {
    form, setField, errors,
    step, setStep,
    isLoading, saveStatus, errorMsg,
    codeDigits, isVerifying, verifyError,
    inputRefs,
    handleRequest, handleCodeInput, handleCodeKeyDown, handleCodePaste, handleConfirm,
  };
}
