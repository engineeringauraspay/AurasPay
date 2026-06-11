import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password, recaptchaToken) =>
    api.post('/api/auth/login', { email, password, recaptchaToken }),

  register: (email, password, recaptchaToken, walletAddress = null) => {
    const data = { email, password, recaptchaToken };
    if (walletAddress) {
      data.walletAddress = walletAddress;
    }
    return api.post('/api/auth/register', data);
  },

  googleAuth: (credential) =>
    api.post('/api/auth/google', { credential }),

  facebookAuth: (accessToken, userID) =>
    api.post('/api/auth/facebook', { accessToken, userID }),

  completeOnboarding: (data) =>
    api.post('/api/auth/onboarding', data),

  getProfile: () =>
    api.get('/api/auth/me'),

  updateProfile: (data) =>
    api.put('/api/auth/profile', data),

  updateWallet: (walletAddress) =>
    api.put('/api/auth/wallet', { walletAddress }),

  updateWallets: (walletData) =>
    api.put('/api/auth/wallets', walletData),

  requestWalletChange: (walletData) =>
    api.post('/api/auth/wallets/request-change', walletData),

  generateApiKey: () =>
    api.post('/api/auth/generate-api-key'),

  getApiKeyInfo: () =>
    api.get('/api/auth/api-key-info'),

  revokeApiKey: () =>
    api.delete('/api/auth/revoke-api-key'),

  generateWebhookSecret: () =>
    api.post('/api/auth/generate-webhook-secret'),

  getWebhookSecretInfo: () =>
    api.get('/api/auth/webhook-secret-info'),

  revokeWebhookSecret: () =>
    api.delete('/api/auth/revoke-webhook-secret'),

  // Subscription API
  subscribeMonthly: (plan, currency = 'usd') =>
    api.post('/api/auth/subscribe-monthly', { plan, currency }),

  // Deprecated - use subscribeMonthly instead
  startTrialSubscription: (plan, currency = 'usd') =>
    api.post('/api/auth/subscribe-monthly', { plan, currency }),

  cancelSubscription: () =>
    api.post('/api/auth/cancel-subscription'),

  reactivateSubscription: () =>
    api.post('/api/auth/reactivate-subscription'),
};

// Payments API
export const paymentsAPI = {
  createPaymentLink: (data) =>
    api.post('/api/payments/payment-link', data),

  getPayments: (params = {}) =>
    api.get('/api/payments', { params }),

  getPayment: (id) =>
    api.get(`/api/payments/${id}`),

  getBalance: () =>
    api.get('/api/payments/balance'),

  getStats: () =>
    api.get('/api/payments/stats'),

  getSupportedTokens: () =>
    api.get('/api/payments/supported-tokens'),

  // Public endpoint - no authentication required
  getPublicPayment: (publicId) =>
    api.get(`/api/payments/public/${publicId}`),
};

// Ethereum Pay API — Transaction Request endpoints (mirrors Solana Pay pattern)
export const solanaPayAPI = {
  // POST: build unsigned tx — returns { transaction: base64, message }
  buildTransaction: (paymentId, account) =>
    api.post(`/api/solana-pay/${paymentId}`, { account }),
};

export const ethereumPayAPI = {
  // GET: fetch payment label/icon
  getPaymentInfo: (paymentId) =>
    api.get(`/api/ethereum-pay/${paymentId}`),

  // POST: build unsigned tx params — returns { transaction, steps, currency, requiresApproval }
  buildTransaction: (paymentId, account) =>
    api.post(`/api/ethereum-pay/${paymentId}`, { account }),
};

// BNB Pay API — Transaction Request endpoints (mirrors Ethereum Pay pattern)
export const bnbPayAPI = {
  getPaymentInfo: (paymentId) =>
    api.get(`/api/bnb-pay/${paymentId}`),

  buildTransaction: (paymentId, account) =>
    api.post(`/api/bnb-pay/${paymentId}`, { account }),

  confirmTransaction: (paymentId, txHash) =>
    api.post(`/api/bnb-pay/${paymentId}/confirm`, { txHash }),
};

// Tron Pay API — Transaction Request endpoints (mirrors Ethereum Pay pattern)
export const tronPayAPI = {
  // GET: fetch payment label/icon
  getPaymentInfo: (paymentId) =>
    api.get(`/api/tron-pay/${paymentId}`),

  // POST: build contract tx params — pass walletconnect=true for full unsigned raw txs
  buildTransaction: (paymentId, account, walletconnect = false) =>
    api.post(`/api/tron-pay/${paymentId}`, { account, walletconnect }),

  // POST: report a broadcast txId so the backend can verify immediately
  confirmTransaction: (paymentId, txId) =>
    api.post(`/api/tron-pay/${paymentId}/confirm`, { txId }),
};

// Credits API
export const creditsAPI = {
  purchaseCredits: (requestData) =>
    api.post('/api/auth/purchase-credits', requestData),
  purchaseCreditsWithCrypto: (requestData) =>
    api.post('/api/auth/purchase-credits-crypto', requestData),
};

// Admin API
export const adminAPI = {
  getUsers: (params = {}) =>
    api.get('/api/admin/users', { params }),
  
  getUser: (id) =>
    api.get(`/api/admin/users/${id}`),
  
  createUser: (userData) =>
    api.post('/api/admin/users', userData),
  
  updateUser: (id, userData) =>
    api.put(`/api/admin/users/${id}`, userData),
  
  deleteUser: (id) =>
    api.delete(`/api/admin/users/${id}`),
  
  adjustCredits: (userId, adjustment, reason) =>
    api.post('/api/admin/adjust-credits', { userId, adjustment, reason }),
  
  getAnalytics: () =>
    api.get('/api/admin/analytics'),
  
  getRecentActivity: () =>
    api.get('/api/admin/recent-activity'),
  
  // Subscription Plans Management
  getSubscriptionPlans: () =>
    api.get('/api/admin/subscription-plans'),

  createSubscriptionPlan: (planData) =>
    api.post('/api/admin/subscription-plans', planData),

  updateSubscriptionPlan: (id, planData) =>
    api.put(`/api/admin/subscription-plans/${id}`, planData),

  deleteSubscriptionPlan: (id) =>
    api.delete(`/api/admin/subscription-plans/${id}`),

  // Credit Pricing Management
  getCreditPricing: () =>
    api.get('/api/admin/credit-pricing'),

  createCreditPricing: (pricingData) =>
    api.post('/api/admin/credit-pricing', pricingData),

  updateCreditPricing: (id, pricingData) =>
    api.put(`/api/admin/credit-pricing/${id}`, pricingData),

  deleteCreditPricing: (id) =>
    api.delete(`/api/admin/credit-pricing/${id}`),
};

// Public API for subscription plans
export const subscriptionAPI = {
  getPublicPlans: () =>
    api.get('/api/admin/subscription-plans/public'),
};

export default api; 