"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Building2, Phone, MapPin, FileText } from "lucide-react";
import { authAPI } from "@/services/api";
import { updateUser } from "@/store/slices/authSlice";
import { AppDispatch } from "@/store/store";

interface FormData {
  legalTradeName: string;
  registeredAddress: string;
  companyMobile: string;
  taxNumber: string;
}

interface Errors {
  legalTradeName?: string;
  registeredAddress?: string;
  companyMobile?: string;
  taxNumber?: string;
}

const inputClass = (hasError?: boolean) =>
  `w-full px-3 py-2 rounded-lg border ${
    hasError ? "border-[var(--color-error)]" : "border-[var(--color-border-primary)]"
  } bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors`;

export default function OnboardingPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const [form, setForm] = useState<FormData>({
    legalTradeName: "",
    registeredAddress: "",
    companyMobile: "",
    taxNumber: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const set = (field: keyof FormData, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const validate = (): boolean => {
    const e: Errors = {};
    if (!form.legalTradeName.trim() || form.legalTradeName.trim().length < 2)
      e.legalTradeName = "Legal/Trade Name must be at least 2 characters";
    if (!form.registeredAddress.trim() || form.registeredAddress.trim().length < 10)
      e.registeredAddress = "Registered Address must be at least 10 characters";
    if (!form.companyMobile.trim() || !/^[+]?[\d\s\-()]+$/.test(form.companyMobile.trim()))
      e.companyMobile = "Enter a valid mobile number";
    if (form.taxNumber.trim() && !/^[A-Za-z0-9\-\s]+$/.test(form.taxNumber.trim()))
      e.taxNumber = "Tax number must be alphanumeric";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setApiError(null);
    try {
      const res = await authAPI.completeOnboarding(form as unknown as Record<string, unknown>);
      if (res.data.success) {
        dispatch(updateUser({ onboardingCompleted: true, ...res.data.data?.user }));
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string; details?: { param: string; msg: string }[] } } };
      const data = e.response?.data;
      if (data?.details) {
        const backendErrors: Errors = {};
        data.details.forEach((d) => { (backendErrors as Record<string, string>)[d.param] = d.msg; });
        setErrors(backendErrors);
      } else {
        setApiError(data?.error ?? "Failed to complete onboarding. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl shadow-xl overflow-hidden">
          <div className="px-8 py-6 border-b border-[var(--color-border-secondary)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-[var(--color-primary)]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-[var(--color-text-primary)]">Complete Your Business Profile</h1>
                <p className="text-xs text-[var(--color-text-muted)]">Provide your company details to get started</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                <Building2 className="w-3.5 h-3.5" /> Legal / Trade Name <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                type="text" value={form.legalTradeName} onChange={(e) => set("legalTradeName", e.target.value)}
                placeholder="Tech Solutions LLC" disabled={isLoading}
                className={inputClass(!!errors.legalTradeName)}
              />
              {errors.legalTradeName && <p className="text-[var(--color-error)] text-xs">⚠ {errors.legalTradeName}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                <MapPin className="w-3.5 h-3.5" /> Registered Business Address <span className="text-[var(--color-error)]">*</span>
              </label>
              <textarea
                value={form.registeredAddress} onChange={(e) => set("registeredAddress", e.target.value)}
                placeholder="123 Main Street, Suite 100, City, State, ZIP" rows={3} disabled={isLoading}
                className={`${inputClass(!!errors.registeredAddress)} resize-none`}
              />
              {errors.registeredAddress && <p className="text-[var(--color-error)] text-xs">⚠ {errors.registeredAddress}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                <Phone className="w-3.5 h-3.5" /> Company Mobile Number <span className="text-[var(--color-error)]">*</span>
              </label>
              <input
                type="tel" value={form.companyMobile} onChange={(e) => set("companyMobile", e.target.value)}
                placeholder="+1 555-123-4567" disabled={isLoading}
                className={inputClass(!!errors.companyMobile)}
              />
              {errors.companyMobile && <p className="text-[var(--color-error)] text-xs">⚠ {errors.companyMobile}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                <FileText className="w-3.5 h-3.5" /> Tax Number <span className="text-[var(--color-text-muted)] font-normal">(optional)</span>
              </label>
              <input
                type="text" value={form.taxNumber} onChange={(e) => set("taxNumber", e.target.value)}
                placeholder="123-45-6789 or VAT ID" disabled={isLoading}
                className={inputClass(!!errors.taxNumber)}
              />
              {errors.taxNumber && <p className="text-[var(--color-error)] text-xs">⚠ {errors.taxNumber}</p>}
            </div>

            {apiError && (
              <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3">
                <p className="text-[var(--color-error)] text-xs">{apiError}</p>
              </div>
            )}

            <button
              type="submit" disabled={isLoading}
              className="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg text-sm font-semibold hover:bg-[var(--color-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "Setting up your account..." : "Complete Onboarding & Continue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
