'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { checkAuthStatus } from '@/store/slices/authSlice';

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // Check authentication status on app initialization
    dispatch(checkAuthStatus());
  }, [dispatch]);

  return <>{children}</>;
}
