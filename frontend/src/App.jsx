import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useEffect } from 'react';
import { WagmiProvider } from 'wagmi';
import { wagmiAdapter } from './config/walletconnect';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import OnboardingPage from './pages/OnboardingPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import PaymentsPage from './pages/PaymentsPage';
import PaymentDetailsPage from './pages/PaymentDetailsPage';
import CreatePaymentPage from './pages/CreatePaymentPage';
import PlansPage from './pages/PlansPage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';
import ApiDocsPage from './pages/ApiDocsPage';
import ThankYouPage from './pages/ThankYouPage';
import HelpPage from './pages/HelpPage';
import WalletHelpPage from './pages/WalletHelpPage';
import PrivacyPolicyWalletPage from './pages/PrivacyPolicyWalletPage';
import POSPage from './pages/POSPage';
import PluginsPage from './pages/PluginsPage';
import PublicPaymentPage from './pages/PublicPaymentPage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Meta Pixel PageView tracker for route changes
const MetaPixelTracker = () => {
  const location = useLocation();

  useEffect(() => {
    // Track pageview on route change
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'PageView');
      console.log('Meta Pixel: PageView tracked for', location.pathname);
    }
  }, [location]);

  return null;
};

// Landing page redirect component
const LandingPageRedirect = () => {
  useEffect(() => {
    // Redirect to the Next.js landing page using current hostname
    const currentHost = window.location.hostname;
    const landingPort = '3000';
    window.location.replace(`http://${currentHost}:${landingPort}`);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to landing page...</p>
      </div>
    </div>
  );
};

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <WagmiProvider config={wagmiAdapter.wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <LanguageProvider>
              <AuthProvider>
                <Router>
                  <MetaPixelTracker />
                <div className="min-h-screen dark:bg-gray-50 light:bg-white">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPageRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/pay/:publicId" element={<PublicPaymentPage />} />
              <Route path="/onboarding" element={
                <ProtectedRoute requireOnboarding={false}>
                  <OnboardingPage />
                </ProtectedRoute>
              } />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/payments" element={
                <ProtectedRoute>
                  <PaymentsPage />
                </ProtectedRoute>
              } />
              <Route path="/payments/:id" element={
                <ProtectedRoute>
                  <PaymentDetailsPage />
                </ProtectedRoute>
              } />
              <Route path="/create-payment" element={
                <ProtectedRoute>
                  <CreatePaymentPage />
                </ProtectedRoute>
              } />
              <Route path="/plans" element={
                <ProtectedRoute>
                  <PlansPage />
                </ProtectedRoute>
              } />
              <Route path="/settings" element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute>
                  <AdminPage />
                </ProtectedRoute>
              } />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/help/wallet" element={<WalletHelpPage />} />
              <Route path="/privacy/wallet" element={<PrivacyPolicyWalletPage />} />
              <Route path="/api-docs" element={<ApiDocsPage />} />
              <Route path="/thank-you" element={
                <ProtectedRoute>
                  <ThankYouPage />
                </ProtectedRoute>
              } />
              <Route path="/pos" element={
                <ProtectedRoute>
                  <POSPage />
                </ProtectedRoute>
              } />
              <Route path="/plugins" element={
                <ProtectedRoute>
                  <PluginsPage />
                </ProtectedRoute>
              } />

              {/* Redirect unknown routes to dashboard */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            
            {/* Toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  style: {
                    background: '#10b981',
                  },
                },
                error: {
                  style: {
                    background: '#ef4444',
                  },
                },
              }}
            />
                </div>
              </Router>
            </AuthProvider>
            </LanguageProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
