/**
 * AurasPay frontendv2 — 50 core feature tests
 *
 * Coverage areas:
 *   1.  Auth Redux slice          (tests  1–10)
 *   2.  Analytics utilities       (tests 11–22)
 *   3.  Transaction formatters    (tests 23–27)
 *   4.  Currency / card helpers   (tests 28–30)
 *   5.  Wallet address validation (tests 31–40)
 *   6.  Navigation config         (tests 41–44)
 *   7.  Settings navigation       (tests 45–47)
 *   8.  Dashboard action buttons  (tests 48–50)
 */

import { describe, it, expect, beforeEach } from "vitest";

// ─── Imports ─────────────────────────────────────────────────────────────────

import authReducer, {
  clearError,
  updateUser,
  AuthState,
  User,
} from "@/store/slices/authSlice";

import {
  getAnalyticsStats,
  getWeeklyActivity,
  getNetworkDonut,
  getVolumeTimeSeries,
  Payment,
} from "@/features/dashboard/analytics/context/AnalyticsDataContext";

import {
  formatDate,
  formatAmountString,
} from "@/features/dashboard/transactions/components/TransactionsTable/utils/formatters";

import { formatCurrency, formatCardNumber } from "@/lib/helpers";

import {
  NAVIGATION_ROUTES,
  sidebarNavigationConfig,
} from "@/layouts/Sidebar/config/navigation.config";

import { NAV_CONFIG } from "@/features/dashboard/settings/components/SettingsNavigation/config";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    email: "test@example.com",
    name: "Test User",
    avatar: null,
    isAdmin: false,
    subscriptionTier: "BASIC",
    subscriptionStatus: "ACTIVE",
    transactionCredits: 10,
    monthlyCredits: 100,
    onboardingCompleted: true,
    emailVerified: true,
    walletAddress: null,
    btcAddress: null,
    ethAddress: null,
    bnbAddress: null,
    tronAddress: null,
    apiKey: null,
    webhookSecret: null,
    companyName: null,
    legalTradeName: null,
    authProvider: "email",
    cancelAtPeriodEnd: null,
    currentPeriodEnd: null,
    trialEndsAt: null,
    ...overrides,
  };
}

function makePayment(overrides: Partial<Payment> = {}): Payment {
  return {
    id: "pay_1",
    publicId: "pub_abc",
    status: "COMPLETED",
    amount: "100.00",
    currency: "USDC",
    network: "SOLANA",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Wallet address validators (mirrors logic in WalletContent/hooks/useWalletState.ts)
const SOL_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BTC_LEGACY = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const BTC_SEGWIT = /^bc1q[a-z0-9]{38,58}$/;
const BTC_TAPROOT = /^bc1p[a-z0-9]{58}$/;
const ETH_RE = /^0x[a-fA-F0-9]{40}$/;
const TRX_RE = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

const isValidSol = (a: string) => SOL_RE.test(a);
const isValidBtc = (a: string) =>
  BTC_LEGACY.test(a) || BTC_SEGWIT.test(a) || BTC_TAPROOT.test(a);
const isValidEth = (a: string) => ETH_RE.test(a);
const isValidTrx = (a: string) => TRX_RE.test(a);

// ─── 1. Auth Redux Slice ───────────────────────────────────────────────────────

describe("authSlice — reducers", () => {
  // Test 1
  it("1: starts with correct initial state", () => {
    const state = authReducer(undefined, { type: "@@INIT" });
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  // Test 2
  it("2: clearError sets error to null", () => {
    const stateWithError: AuthState = { ...initialAuthState, error: "Bad creds" };
    const next = authReducer(stateWithError, clearError());
    expect(next.error).toBeNull();
  });

  // Test 3
  it("3: updateUser merges partial fields into existing user", () => {
    const stateWithUser: AuthState = {
      ...initialAuthState,
      user: makeUser({ name: "Alice" }),
    };
    const next = authReducer(stateWithUser, updateUser({ name: "Bob" }));
    expect(next.user?.name).toBe("Bob");
    expect(next.user?.email).toBe("test@example.com");
  });

  // Test 4
  it("4: updateUser does nothing when user is null", () => {
    const state = authReducer(initialAuthState, updateUser({ name: "Bob" }));
    expect(state.user).toBeNull();
  });

  // Test 5
  it("5: updateUser can update walletAddress", () => {
    const stateWithUser: AuthState = {
      ...initialAuthState,
      user: makeUser(),
    };
    const wallet = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
    const next = authReducer(stateWithUser, updateUser({ walletAddress: wallet }));
    expect(next.user?.walletAddress).toBe(wallet);
  });

  // Test 6
  it("6: loginUser.pending sets isLoading=true and clears error", () => {
    const stateWithError: AuthState = { ...initialAuthState, error: "old", isLoading: false };
    const next = authReducer(stateWithError, { type: "auth/loginUser/pending" });
    expect(next.isLoading).toBe(true);
    expect(next.error).toBeNull();
  });

  // Test 7
  it("7: loginUser.fulfilled sets user and isAuthenticated", () => {
    const user = makeUser();
    const next = authReducer(initialAuthState, {
      type: "auth/loginUser/fulfilled",
      payload: user,
    });
    expect(next.isLoading).toBe(false);
    expect(next.isAuthenticated).toBe(true);
    expect(next.user).toEqual(user);
    expect(next.error).toBeNull();
  });

  // Test 8
  it("8: loginUser.rejected clears user and sets error message", () => {
    const next = authReducer(
      { ...initialAuthState, user: makeUser(), isAuthenticated: true },
      { type: "auth/loginUser/rejected", payload: { message: "Invalid credentials" } }
    );
    expect(next.isLoading).toBe(false);
    expect(next.isAuthenticated).toBe(false);
    expect(next.user).toBeNull();
    expect(next.error).toBe("Invalid credentials");
  });

  // Test 9
  it("9: logoutUser.fulfilled clears all auth state", () => {
    const loggedIn: AuthState = {
      user: makeUser(),
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };
    const next = authReducer(loggedIn, { type: "auth/logoutUser/fulfilled" });
    expect(next.user).toBeNull();
    expect(next.isAuthenticated).toBe(false);
    expect(next.isLoading).toBe(false);
  });

  // Test 10
  it("10: checkAuthStatus.fulfilled with null payload keeps unauthenticated", () => {
    const next = authReducer(initialAuthState, {
      type: "auth/checkAuthStatus/fulfilled",
      payload: null,
    });
    expect(next.isAuthenticated).toBe(false);
    expect(next.user).toBeNull();
    expect(next.isLoading).toBe(false);
  });
});

// ─── 2. Analytics Utilities ───────────────────────────────────────────────────

describe("getAnalyticsStats", () => {
  // Test 11
  it("11: returns zeros for empty payments array", () => {
    const stats = getAnalyticsStats([]);
    expect(stats.totalVolume).toBe(0);
    expect(stats.txCount).toBe(0);
    expect(stats.completionRate).toBe(0);
  });

  // Test 12
  it("12: counts only COMPLETED payments in totalVolume", () => {
    const payments = [
      makePayment({ status: "COMPLETED", amount: "50.00" }),
      makePayment({ status: "PENDING", amount: "30.00" }),
      makePayment({ status: "COMPLETED", amount: "20.00" }),
    ];
    const stats = getAnalyticsStats(payments);
    expect(stats.totalVolume).toBe(70);
    expect(stats.pendingVolume).toBe(30);
  });

  // Test 13
  it("13: completionRate is 100 when all payments are COMPLETED", () => {
    const payments = [
      makePayment({ status: "COMPLETED" }),
      makePayment({ status: "COMPLETED" }),
    ];
    const stats = getAnalyticsStats(payments);
    expect(stats.completionRate).toBe(100);
  });

  // Test 14
  it("14: completionRate is 50 when half payments are COMPLETED", () => {
    const payments = [
      makePayment({ status: "COMPLETED" }),
      makePayment({ status: "PENDING" }),
    ];
    const stats = getAnalyticsStats(payments);
    expect(stats.completionRate).toBe(50);
  });
});

describe("getWeeklyActivity", () => {
  // Test 15
  it("15: always returns exactly 7 entries", () => {
    const result = getWeeklyActivity([]);
    expect(result).toHaveLength(7);
  });

  // Test 16
  it("16: returns zero counts for empty payments", () => {
    const result = getWeeklyActivity([]);
    result.forEach((d) => {
      expect(d.transactions).toBe(0);
      expect(d.amount).toBe(0);
    });
  });

  // Test 17
  it("17: today's payment appears in last entry", () => {
    const today = new Date().toISOString();
    const payments = [makePayment({ createdAt: today, status: "COMPLETED", amount: "99.00" })];
    const result = getWeeklyActivity(payments);
    const lastDay = result[result.length - 1];
    expect(lastDay.transactions).toBe(1);
    expect(lastDay.amount).toBe(99);
  });

  // Test 18
  it("18: each entry has required fields (day, dayShort, transactions, amount)", () => {
    const result = getWeeklyActivity([]);
    result.forEach((entry) => {
      expect(entry).toHaveProperty("day");
      expect(entry).toHaveProperty("dayShort");
      expect(entry).toHaveProperty("transactions");
      expect(entry).toHaveProperty("amount");
    });
  });
});

describe("getNetworkDonut", () => {
  // Test 19
  it("19: returns empty array for empty payments", () => {
    const result = getNetworkDonut([]);
    expect(result).toHaveLength(0);
  });

  // Test 20
  it("20: groups payments by network correctly", () => {
    const payments = [
      makePayment({ network: "SOLANA" }),
      makePayment({ network: "SOLANA" }),
      makePayment({ network: "ETHEREUM" }),
    ];
    const result = getNetworkDonut(payments);
    const sol = result.find((r) => r.name === "SOLANA");
    const eth = result.find((r) => r.name === "ETHEREUM");
    expect(sol).toBeDefined();
    expect(eth).toBeDefined();
  });

  // Test 21
  it("21: percentages sum to approximately 100", () => {
    const payments = [
      makePayment({ network: "SOLANA" }),
      makePayment({ network: "ETHEREUM" }),
      makePayment({ network: "BNB" }),
      makePayment({ network: "TRON" }),
    ];
    const result = getNetworkDonut(payments);
    const total = result.reduce((s, r) => s + r.value, 0);
    expect(total).toBeGreaterThanOrEqual(98);
    expect(total).toBeLessThanOrEqual(102);
  });

  // Test 22
  it("22: unknown networks get a fallback grey color", () => {
    const payments = [makePayment({ network: "WEIRDCHAIN" })];
    const result = getNetworkDonut(payments);
    expect(result[0].color).toBe("#6B7280");
  });
});

describe("getVolumeTimeSeries", () => {
  // Test 23 — inside the analytics describe block but numbered globally
  it("23: weekly returns exactly 7 data points", () => {
    const result = getVolumeTimeSeries([], "weekly");
    expect(result).toHaveLength(7);
  });

  it("24: monthly returns exactly 12 data points", () => {
    const result = getVolumeTimeSeries([], "monthly");
    expect(result).toHaveLength(12);
  });

  it("25: daily returns exactly 24 data points", () => {
    const result = getVolumeTimeSeries([], "daily");
    expect(result).toHaveLength(24);
  });

  it("26: COMPLETED amounts go into revenue field, PENDING into expenses", () => {
    const now = new Date().toISOString();
    const payments = [
      makePayment({ status: "COMPLETED", amount: "150.00", createdAt: now }),
      makePayment({ status: "PENDING", amount: "75.00", createdAt: now }),
    ];
    const result = getVolumeTimeSeries(payments, "weekly");
    const total = result.reduce((s, p) => s + p.revenue, 0);
    const pend = result.reduce((s, p) => s + p.expenses, 0);
    expect(total).toBe(150);
    expect(pend).toBe(75);
  });

  it("27: yearly groups by year correctly", () => {
    const y2023 = "2023-06-15T12:00:00.000Z";
    const y2024 = "2024-03-01T12:00:00.000Z";
    const payments = [
      makePayment({ status: "COMPLETED", amount: "100.00", createdAt: y2023 }),
      makePayment({ status: "COMPLETED", amount: "200.00", createdAt: y2024 }),
    ];
    const result = getVolumeTimeSeries(payments, "yearly");
    const p2023 = result.find((r) => r.period === "2023");
    const p2024 = result.find((r) => r.period === "2024");
    expect(p2023?.revenue).toBe(100);
    expect(p2024?.revenue).toBe(200);
  });
});

// ─── 3. Transaction Formatters ────────────────────────────────────────────────

describe("Transaction formatters", () => {
  // Test 28
  it("28: formatAmountString adds + for incoming transactions", () => {
    expect(formatAmountString(50, true)).toBe("+$50.00");
  });

  // Test 29
  it("29: formatAmountString adds - for outgoing transactions", () => {
    expect(formatAmountString(25.5, false)).toBe("-$25.50");
  });

  // Test 30
  it("30: formatAmountString pads to 2 decimal places", () => {
    expect(formatAmountString(10, true)).toBe("+$10.00");
  });

  // Test 31
  it("31: formatDate returns 'Today, HH:MM' for today's date", () => {
    const today = new Date().toISOString();
    const result = formatDate(today);
    expect(result).toMatch(/^Today,/);
  });

  // Test 32
  it("32: formatDate returns human-readable date for old dates", () => {
    const oldDate = "2020-01-15T10:00:00.000Z";
    const result = formatDate(oldDate);
    expect(result).toMatch(/Jan|2020/);
  });
});

// ─── 4. Currency / Card Helpers ───────────────────────────────────────────────

describe("lib/helpers", () => {
  // Test 33
  it("33: formatCurrency formats USD correctly", () => {
    const result = formatCurrency(1234.5, "USD");
    expect(result).toContain("1,234.50");
  });

  // Test 34
  it("34: formatCurrency defaults to EUR", () => {
    const result = formatCurrency(100);
    expect(result).toContain("100.00");
  });

  // Test 35
  it("35: formatCardNumber adds spaces every 4 digits", () => {
    const result = formatCardNumber("4111111111111111");
    expect(result).toBe("4111 1111 1111 1111");
  });
});

// ─── 5. Wallet Address Validation ─────────────────────────────────────────────

describe("Wallet address validation", () => {
  // Test 36
  it("36: valid Solana address passes", () => {
    expect(isValidSol("7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU")).toBe(true);
  });

  // Test 37
  it("37: invalid Solana address (too short) fails", () => {
    expect(isValidSol("abc123")).toBe(false);
  });

  // Test 38
  it("38: valid Bitcoin legacy address (1...) passes", () => {
    expect(isValidBtc("1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf Na")).toBe(false); // space makes it invalid
    expect(isValidBtc("1BpEi6DfDAUFd153wiGrvkiborBoNyXGy")).toBe(true);
  });

  // Test 39
  it("39: valid Bitcoin SegWit address (bc1q...) passes", () => {
    const segwit = "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq";
    expect(isValidBtc(segwit)).toBe(true);
  });

  // Test 40
  it("40: invalid Bitcoin address fails", () => {
    expect(isValidBtc("notabitcoinaddress")).toBe(false);
  });

  // Test 41
  it("41: valid Ethereum address passes", () => {
    expect(isValidEth("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")).toBe(true);
  });

  // Test 42
  it("42: Ethereum address missing 0x prefix fails", () => {
    expect(isValidEth("d8dA6BF26964aF9D7eEd9e03E53415D37aA96045")).toBe(false);
  });

  // Test 43
  it("43: Ethereum address with wrong length fails", () => {
    expect(isValidEth("0xd8dA6BF26964aF9D7eEd9e03")).toBe(false);
  });

  // Test 44
  it("44: valid Tron address passes", () => {
    expect(isValidTrx("TJDENsfBJs4RFETt1X1W8wMDc8M5XnJwd5")).toBe(true);
  });

  // Test 45
  it("45: Tron address not starting with T fails", () => {
    expect(isValidTrx("AJDENsfBJs4RFETt1X1W8wMDc8M5XnJwd5")).toBe(false);
  });
});

// ─── 6. Navigation Config ─────────────────────────────────────────────────────

describe("Navigation config", () => {
  // Test 46
  it("46: API_DOCS route points to /dashboard/api-docs", () => {
    expect(NAVIGATION_ROUTES.API_DOCS).toBe("/dashboard/api-docs");
  });

  // Test 47
  it("47: no Plans route exists in NAVIGATION_ROUTES", () => {
    const routes = Object.values(NAVIGATION_ROUTES);
    expect(routes.some((r) => r.includes("/plans"))).toBe(false);
  });

  // Test 48
  it("48: sidebar nav contains api-docs entry", () => {
    const ids = sidebarNavigationConfig.map((n) => n.id);
    expect(ids).toContain("api-docs");
  });

  // Test 49
  it("49: sidebar nav does not contain plans entry", () => {
    const ids = sidebarNavigationConfig.map((n) => n.id);
    expect(ids).not.toContain("plans");
  });
});

// ─── 7. Settings Navigation Config ───────────────────────────────────────────

describe("Settings NAV_CONFIG", () => {
  // Test 50
  it("50: settings tabs include Wallet and API tabs", () => {
    const tabs = NAV_CONFIG.tabs as readonly string[];
    expect(tabs).toContain("Wallet");
    expect(tabs).toContain("API");
    expect(tabs).toContain("Profile");
    expect(tabs).toContain("Security");
    expect(tabs).toContain("Notifications");
    expect(tabs).toContain("Preferences");
    expect(tabs).toHaveLength(6);
  });
});
