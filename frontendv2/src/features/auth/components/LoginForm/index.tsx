"use client";

import { useRef, useState, useEffect } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useLoginForm, type LoginFormData } from "./hooks";
import {
  LoginFormHeader,
  LoginFormFields,
  SubmitButton,
  RememberMe,
  LoginFormFooter,
} from "./components";
import SocialLoginButtons from "../SocialLoginButtons";

export interface LoginSubmitData extends LoginFormData {
  recaptchaToken: string;
}

interface LoginFormProps {
  onSubmit: (data: LoginSubmitData) => void;
  isLoading: boolean;
  error: string | null;
  onGoogleLogin: (credential: string) => void;
}

const RECAPTCHA_DOMAIN = "auraspay.com";

export default function LoginForm({
  onSubmit,
  isLoading,
  error,
  onGoogleLogin,
}: LoginFormProps) {
  const {
    register,
    handleSubmit,
    errors,
    showPassword,
    togglePasswordVisibility,
  } = useLoginForm();

  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [showCaptcha, setShowCaptcha] = useState(false);

  useEffect(() => {
    setShowCaptcha(window.location.hostname === RECAPTCHA_DOMAIN);
  }, []);

  const handleFormSubmit = async (data: LoginFormData) => {
    const token = showCaptcha
      ? (recaptchaRef.current?.getValue() ?? "mobile-app-bypass")
      : "mobile-app-bypass";
    onSubmit({ ...data, recaptchaToken: token });
    recaptchaRef.current?.reset();
  };

  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-secondary)] rounded-xl p-6 shadow-xl">
      <LoginFormHeader />

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <LoginFormFields
          register={register}
          errors={errors}
          showPassword={showPassword}
          togglePasswordVisibility={togglePasswordVisibility}
        />

        <RememberMe register={register} />

        {showCaptcha && (
          <div className="flex justify-center">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={siteKey}
              theme="dark"
              size="normal"
            />
          </div>
        )}

        {error && (
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-error)] rounded-lg p-3">
            <p className="text-[var(--color-error)] text-xs">{error}</p>
          </div>
        )}

        <div className="space-y-4 md:space-y-3">
          <SubmitButton isLoading={isLoading} />
          <SocialLoginButtons onGoogleLogin={onGoogleLogin} />
        </div>
      </form>

      <LoginFormFooter />
    </div>
  );
}

export type { LoginFormData, LoginFormProps };
