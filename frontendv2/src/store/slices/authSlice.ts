import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authAPI } from '@/services/api';

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;       // mapped from `picture`
  isAdmin: boolean;
  subscriptionTier: string;
  subscriptionStatus: string;
  transactionCredits: number;
  monthlyCredits: number;
  onboardingCompleted: boolean;
  emailVerified: boolean;
  walletAddress: string | null;
  btcAddress: string | null;
  ethAddress: string | null;
  bnbAddress: string | null;
  tronAddress: string | null;
  apiKey: string | null;
  webhookSecret: string | null;
  companyName: string | null;
  legalTradeName: string | null;
  authProvider: string;
  cancelAtPeriodEnd: boolean | null;
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
}

export interface TwoFactorPending {
  requiresTwoFactor: true;
  twoFactorToken: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  twoFactorPending: boolean;
  twoFactorToken: string | null;
  twoFactorEmail: string | null;
}

// Map raw backend response → our User type
function mapUser(raw: Record<string, unknown>): User {
  return {
    id: raw.id as string,
    email: raw.email as string,
    name: (raw.name as string | null) ?? null,
    avatar: (raw.picture as string | null) ?? null,
    isAdmin: (raw.isAdmin as boolean) ?? false,
    subscriptionTier: (raw.subscriptionTier as string) ?? 'NONE',
    subscriptionStatus: (raw.subscriptionStatus as string) ?? 'INACTIVE',
    transactionCredits: (raw.transactionCredits as number) ?? 0,
    monthlyCredits: (raw.monthlyCredits as number) ?? 0,
    onboardingCompleted: (raw.onboardingCompleted as boolean) ?? false,
    emailVerified: (raw.emailVerified as boolean) ?? false,
    walletAddress: (raw.walletAddress as string | null) ?? null,
    btcAddress: (raw.btcAddress as string | null) ?? null,
    ethAddress: (raw.ethAddress as string | null) ?? null,
    bnbAddress: (raw.bnbAddress as string | null) ?? null,
    tronAddress: (raw.tronAddress as string | null) ?? null,
    apiKey: (raw.apiKey as string | null) ?? null,
    webhookSecret: (raw.webhookSecret as string | null) ?? null,
    companyName: (raw.companyName as string | null) ?? null,
    legalTradeName: (raw.legalTradeName as string | null) ?? null,
    authProvider: (raw.authProvider as string) ?? 'email',
    cancelAtPeriodEnd: (raw.cancelAtPeriodEnd as boolean | null) ?? null,
    currentPeriodEnd: (raw.currentPeriodEnd as string | null) ?? null,
    trialEndsAt: (raw.trialEndsAt as string | null) ?? null,
  };
}

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { email: string; password: string; recaptchaToken: string }, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(
        credentials.email,
        credentials.password,
        credentials.recaptchaToken
      );
      // 2FA required — return pending state (no token yet)
      if (response.data.requiresTwoFactor) {
        return {
          requiresTwoFactor: true as const,
          twoFactorToken: response.data.data.twoFactorToken as string,
          email: response.data.data.email as string,
        };
      }
      const { token, user } = response.data.data;
      localStorage.setItem('token', token);
      return mapUser(user);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string; emailNotVerified?: boolean } } };
      const message = err.response?.data?.error || 'Login failed';
      const emailNotVerified = err.response?.data?.emailNotVerified;
      return rejectWithValue({ message, emailNotVerified: !!emailNotVerified });
    }
  }
);

export const googleLogin = createAsyncThunk(
  'auth/googleLogin',
  async (credential: string, { rejectWithValue }) => {
    try {
      const response = await authAPI.googleAuth(credential);
      if (response.data.requiresTwoFactor) {
        return {
          requiresTwoFactor: true as const,
          twoFactorToken: response.data.data.twoFactorToken as string,
          email: response.data.data.email as string,
        };
      }
      const { token, user } = response.data.data;
      localStorage.setItem('token', token);
      return mapUser(user);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || 'Google login failed');
    }
  }
);

export const verifyTwoFactor = createAsyncThunk(
  'auth/verifyTwoFactor',
  async ({ twoFactorToken, code }: { twoFactorToken: string; code: string }, { rejectWithValue }) => {
    try {
      const response = await authAPI.verifyTwoFactor(twoFactorToken, code);
      const { token, user } = response.data.data;
      localStorage.setItem('token', token);
      return mapUser(user);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || 'Verification failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
  }
  return null;
});

export const checkAuthStatus = createAsyncThunk(
  'auth/checkAuthStatus',
  async (_, { rejectWithValue }) => {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const response = await authAPI.getProfile();
      return mapUser(response.data.data.user);
    } catch {
      localStorage.removeItem('token');
      return null;
    }
  }
);

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,   // start true so ProtectedRoute waits for checkAuthStatus before redirecting
  error: null,
  twoFactorPending: false,
  twoFactorToken: null,
  twoFactorEmail: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearTwoFactor: (state) => {
      state.twoFactorPending = false;
      state.twoFactorToken = null;
      state.twoFactorEmail = null;
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    updateTwoFactorToken: (state, action: PayloadAction<string>) => {
      state.twoFactorToken = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // loginUser
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        if ('requiresTwoFactor' in action.payload) {
          state.twoFactorPending = true;
          state.twoFactorToken = action.payload.twoFactorToken;
          state.twoFactorEmail = action.payload.email;
        } else {
          state.user = action.payload;
          state.isAuthenticated = true;
          state.twoFactorPending = false;
          state.twoFactorToken = null;
          state.twoFactorEmail = null;
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        const payload = action.payload as { message: string } | undefined;
        state.error = payload?.message ?? 'Login failed';
      })
      // googleLogin
      .addCase(googleLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        if ('requiresTwoFactor' in action.payload) {
          state.twoFactorPending = true;
          state.twoFactorToken = action.payload.twoFactorToken;
          state.twoFactorEmail = action.payload.email;
        } else {
          state.user = action.payload;
          state.isAuthenticated = true;
          state.twoFactorPending = false;
          state.twoFactorToken = null;
          state.twoFactorEmail = null;
        }
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // verifyTwoFactor
      .addCase(verifyTwoFactor.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyTwoFactor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.twoFactorPending = false;
        state.twoFactorToken = null;
        state.twoFactorEmail = null;
        state.error = null;
      })
      .addCase(verifyTwoFactor.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // logoutUser
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
        state.isLoading = false;
      })
      // checkAuthStatus
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, clearTwoFactor, updateUser, updateTwoFactorToken } = authSlice.actions;
export default authSlice.reducer;
