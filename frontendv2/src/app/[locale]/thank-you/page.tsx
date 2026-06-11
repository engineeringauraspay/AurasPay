"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle,
  CreditCard,
  ArrowRight,
  Home,
  Settings,
  Sparkles,
  Gift,
  Zap,
} from "lucide-react";

function ThankYouContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  const paymentStatus = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");
  const trial = searchParams.get("trial");

  useEffect(() => {
    if (paymentStatus === "success") {
      setIsLoading(false);
      setShowConfetti(true);
    } else if (paymentStatus === "cancelled") {
      setIsLoading(false);
    }
  }, [paymentStatus, trial]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto" />
          <p className="mt-4 text-white text-lg font-semibold">Processing your payment...</p>
          <p className="mt-2 text-gray-300 text-sm">Please wait a moment</p>
        </div>
      </div>
    );
  }

  if (paymentStatus === "cancelled") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center border border-white/20">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CreditCard className="h-8 w-8 text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Payment Cancelled</h1>
            <p className="text-gray-300 mb-8">
              Your payment was cancelled. No charges were made to your account.
            </p>
            <div className="space-y-4">
              <button
                onClick={() => router.push("/dashboard/settings")}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
              >
                <Settings className="h-5 w-5" />
                Try Again
              </button>
              <button
                onClick={() => router.push("/dashboard")}
                className="w-full bg-white/10 text-white py-3 px-6 rounded-lg font-medium hover:bg-white/20 transition-all flex items-center justify-center gap-2"
              >
                <Home className="h-5 w-5" />
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-cyan-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Confetti */}
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
                animation: "float linear infinite",
              }}
            >
              <Sparkles className="h-5 w-5 text-cyan-400 opacity-70" />
            </div>
          ))}
        </div>
      )}

      <div className="max-w-2xl w-full z-10">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 text-center border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
          {/* Success Icon */}
          <div className="relative mb-8">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-green-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-green-500/50">
              <CheckCircle className="h-16 w-16 text-white drop-shadow-lg" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-green-400/30 animate-ping" />
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-4">
              {trial === "success" ? "🎉 Welcome to Your Free Trial!" : "✨ Payment Successful!"}
            </h1>
            <p className="text-lg md:text-xl text-gray-200">
              {trial === "success"
                ? "Your 7-day free trial has started! Enjoy full access to all features."
                : "Your payment has been processed and credits have been added to your account."}
            </p>
          </div>

          <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 rounded-2xl p-6 mb-8 border-2 border-cyan-400/30 shadow-xl">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Gift className="h-6 w-6 text-cyan-400" />
              <h3 className="text-xl font-bold text-cyan-300">What&apos;s Next?</h3>
            </div>
            <div className="space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span>{trial === "success" ? "Your 7-day free trial has started" : "Your payment has been processed"}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <Zap className="h-5 w-5 text-yellow-400" />
                <span>Credits are being activated to your account</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <CheckCircle className="h-5 w-5 text-cyan-400" />
                <span>You can start creating payment links immediately</span>
              </div>
            </div>
          </div>

          {sessionId && (
            <div className="bg-white/5 rounded-xl p-4 mb-8 border border-white/10">
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Transaction ID</p>
              <p className="text-sm text-cyan-300 font-mono break-all">{sessionId}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => router.push("/dashboard/create-payment")}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-cyan-700 hover:to-blue-700 transition-all flex items-center justify-center gap-3"
            >
              <Zap className="h-6 w-6" />
              Create Your First Payment
              <ArrowRight className="h-6 w-6" />
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full bg-white/10 text-white py-4 px-6 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 flex items-center justify-center gap-3"
            >
              <Home className="h-5 w-5" />
              Go to Dashboard
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10">
            <p className="text-sm text-gray-300 mb-3">
              🎁 {trial === "success" ? "Your trial includes full API access and all features!" : "Thank you for choosing AURAS Pay!"}
            </p>
            <p className="text-xs text-gray-400">
              Need help?{" "}
              <Link href="/dashboard/api-docs" className="text-cyan-400 hover:text-cyan-300 underline">
                View API documentation
              </Link>{" "}
              or{" "}
              <Link href="/dashboard/help" className="text-cyan-400 hover:text-cyan-300 underline">
                contact support
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          from { transform: translateY(0) rotate(0deg); opacity: 1; }
          to { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white" />
      </div>
    }>
      <ThankYouContent />
    </Suspense>
  );
}
