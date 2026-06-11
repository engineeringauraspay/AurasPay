import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export function ProtectedRoute({ children, requireOnboarding = true }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check onboarding status for NEW users only
  // Only enforce onboarding if:
  // 1. Onboarding is required for this route (default true)
  // 2. User has verified email (ready for onboarding)
  // 3. User has NOT completed onboarding
  // 4. User is not already on the onboarding page
  if (
    requireOnboarding &&
    user?.emailVerified &&
    !user?.onboardingCompleted &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" state={{ from: location }} replace />;
  }

  return children;
} 