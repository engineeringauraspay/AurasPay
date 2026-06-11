"use client";

import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "@/i18n/navigation";
import { RootState, AppDispatch } from "@/store/store";
import { checkAuthStatus } from "@/store/slices/authSlice";
import { LoginLayout } from "@/features/auth";

export default function LoginPage() {
  const { isAuthenticated, isLoading, user } = useSelector(
    (state: RootState) => state.auth
  );
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  // On mount, verify token — if already authenticated, skip login screen
  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      if (user && !user.onboardingCompleted) {
        router.push("/onboarding");
      } else {
        router.push("/dashboard");
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  // While checking token, show a minimal spinner (avoids flash of login form)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--color-primary)]/30 border-t-[var(--color-primary)] rounded-full animate-spin" />
      </div>
    );
  }

  // Already authenticated — redirect is in flight, render nothing
  if (isAuthenticated) return null;

  return <LoginLayout />;
}
