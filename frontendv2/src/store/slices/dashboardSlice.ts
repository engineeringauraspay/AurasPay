import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Types
export interface DashboardStats {
  totalBalance: number;
  monthlyChange: number;
  totalTransactions: number;
  pendingTransactions: number;
}

export interface DashboardState {
  stats: DashboardStats;
  isLoading: boolean;
  lastUpdated: string | null;
  currency: 'USD' | 'EUR' | 'GBP';
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
}

// Initial state
const initialState: DashboardState = {
  stats: {
    totalBalance: 83119.23,
    monthlyChange: 12.5,
    totalTransactions: 156,
    pendingTransactions: 3,
  },
  isLoading: false,
  lastUpdated: null,
  currency: 'EUR',
  theme: 'dark',
  sidebarCollapsed: false,
};

// Slice
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    updateStats: (state, action: PayloadAction<Partial<DashboardStats>>) => {
      state.stats = { ...state.stats, ...action.payload };
      state.lastUpdated = new Date().toISOString();
    },
    setCurrency: (state, action: PayloadAction<'USD' | 'EUR' | 'GBP'>) => {
      state.currency = action.payload;
    },
    setTheme: (state, action: PayloadAction<'dark' | 'light'>) => {
      state.theme = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    refreshData: (state) => {
      state.isLoading = true;
      state.lastUpdated = new Date().toISOString();
      // Simulate data refresh
      setTimeout(() => {
        state.isLoading = false;
      }, 1000);
    },
  },
});

export const {
  updateStats,
  setCurrency,
  setTheme,
  toggleSidebar,
  setLoading,
  refreshData,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
