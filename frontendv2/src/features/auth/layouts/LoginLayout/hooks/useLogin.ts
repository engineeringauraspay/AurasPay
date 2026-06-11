import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "@/i18n/navigation";
import {
  loginUser,
  googleLogin,
  verifyTwoFactor,
  clearError,
  clearTwoFactor,
  updateTwoFactorToken,
} from "@/store/slices/authSlice";
import { RootState, AppDispatch } from "@/store/store";
import { authAPI } from "@/services/api";
import type { LoginSubmitData } from "../../../components";

export function useLogin() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error, twoFactorPending, twoFactorToken, twoFactorEmail } =
    useSelector((state: RootState) => state.auth);

  const onSubmit = async (data: LoginSubmitData) => {
    const result = await dispatch(
      loginUser({ email: data.email, password: data.password, recaptchaToken: data.recaptchaToken })
    );

    if (loginUser.fulfilled.match(result)) {
      const payload = result.payload;
      if (!("requiresTwoFactor" in payload)) {
        // Normal login (mobile bypass) — navigate immediately
        if (!payload.onboardingCompleted) {
          router.push("/onboarding");
        } else {
          router.push("/dashboard");
        }
      }
      // If requiresTwoFactor, the reducer set twoFactorPending = true — UI will switch to OTP screen
    }
  };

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

  const onVerifyTwoFactor = async (code: string) => {
    if (!twoFactorToken) return;
    const result = await dispatch(verifyTwoFactor({ twoFactorToken, code }));
    if (verifyTwoFactor.fulfilled.match(result)) {
      const user = result.payload;
      if (!user.onboardingCompleted) {
        router.push("/onboarding");
      } else {
        router.push("/dashboard");
      }
    }
  };

  const onResendCode = async () => {
    if (!twoFactorToken) return;
    try {
      const response = await authAPI.resendTwoFactor(twoFactorToken);
      if (response.data.success) {
        // Update the token (resend returns a fresh one)
        dispatch(updateTwoFactorToken(response.data.data.twoFactorToken));
        return { success: true };
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      return { success: false, error: e.response?.data?.error || "Failed to resend code" };
    }
    return { success: false, error: "Failed to resend code" };
  };

  const onBackToLogin = () => {
    dispatch(clearTwoFactor());
  };

  const handleClearError = () => dispatch(clearError());

  return {
    isLoading,
    error,
    twoFactorPending,
    twoFactorEmail,
    onSubmit,
    handleGoogleLogin,
    onVerifyTwoFactor,
    onResendCode,
    onBackToLogin,
    handleClearError,
  };
}
