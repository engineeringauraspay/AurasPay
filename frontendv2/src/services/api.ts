import axios from 'axios';

// Use empty baseURL so all requests go through the Next.js rewrite proxy
// (avoids CORS — Next.js forwards /api/* to the backend server-side)
const api = axios.create({
  baseURL: '',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string, recaptchaToken: string) =>
    api.post('/api/auth/login', { email, password, recaptchaToken }),

  register: (email: string, password: string, recaptchaToken: string, name?: string) =>
    api.post('/api/auth/register', { email, password, recaptchaToken, name }),

  googleAuth: (credential: string) =>
    api.post('/api/auth/google', { credential }),

  getProfile: () =>
    api.get('/api/auth/me'),

  updateProfile: (data: Record<string, unknown>) =>
    api.put('/api/auth/profile', data),

  completeOnboarding: (data: Record<string, unknown>) =>
    api.post('/api/auth/onboarding', data),

  forgotPassword: (email: string) =>
    api.post('/api/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post('/api/auth/reset-password', { token, password }),

  verifyEmailByToken: (token: string) =>
    api.post('/api/auth/verify-email', { token }),

  verifyEmailByCode: (email: string, code: string) =>
    api.post('/api/auth/verify-email', { code, email }),

  resendVerification: (email: string) =>
    api.post('/api/auth/resend-verification', { email }),

  verifyTwoFactor: (twoFactorToken: string, code: string) =>
    api.post('/api/auth/verify-2fa', { twoFactorToken, code }),

  resendTwoFactor: (twoFactorToken: string) =>
    api.post('/api/auth/resend-2fa', { twoFactorToken }),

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

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/api/auth/change-password', { currentPassword, newPassword }),

  requestWalletChange: (walletData: Record<string, string | null>) =>
    api.post('/api/auth/wallets/request-change', walletData),

  updateWallets: (walletData: Record<string, string>) =>
    api.put('/api/auth/wallets', walletData),

  subscribeMonthly: (planName: string, currency: string) =>
    api.post('/api/auth/subscribe', { plan: planName, currency }),

  cancelSubscription: () =>
    api.post('/api/auth/cancel-subscription'),

  reactivateSubscription: () =>
    api.post('/api/auth/reactivate-subscription'),
};

export const paymentsAPI = {
  createPaymentLink: (data: Record<string, unknown>) =>
    api.post('/api/payments/payment-link', data),

  getPayments: (params: Record<string, unknown> = {}) =>
    api.get('/api/payments', { params }),

  getPayment: (id: string) =>
    api.get(`/api/payments/${id}`),

  getStats: () =>
    api.get('/api/payments/stats'),

  getBalance: () =>
    api.get('/api/payments/balance'),

  getSupportedTokens: () =>
    api.get('/api/payments/supported-tokens'),

  getPublicPayment: (publicId: string) =>
    api.get(`/api/payments/public/${publicId}`),
};

export const creditsAPI = {
  purchaseCredits: (requestData: Record<string, unknown>) =>
    api.post('/api/auth/purchase-credits', requestData),
  purchaseCreditsWithCrypto: (requestData: Record<string, unknown>) =>
    api.post('/api/auth/purchase-credits-crypto', requestData),
};

export const adminAPI = {
  getUsers: (params: Record<string, unknown> = {}) =>
    api.get('/api/admin/users', { params }),

  getUser: (id: string) =>
    api.get(`/api/admin/users/${id}`),

  createUser: (userData: Record<string, unknown>) =>
    api.post('/api/admin/users', userData),

  updateUser: (id: string, userData: Record<string, unknown>) =>
    api.put(`/api/admin/users/${id}`, userData),

  deleteUser: (id: string) =>
    api.delete(`/api/admin/users/${id}`),

  getAnalytics: () =>
    api.get('/api/admin/analytics'),

  getRecentActivity: () =>
    api.get('/api/admin/recent-activity'),

  adjustCredits: (userId: string, adjustment: number, reason: string) =>
    api.post('/api/admin/adjust-credits', { userId, adjustment, reason }),

  getSubscriptionPlans: () =>
    api.get('/api/admin/subscription-plans'),

  createSubscriptionPlan: (planData: Record<string, unknown>) =>
    api.post('/api/admin/subscription-plans', planData),

  updateSubscriptionPlan: (id: string, planData: Record<string, unknown>) =>
    api.put(`/api/admin/subscription-plans/${id}`, planData),

  deleteSubscriptionPlan: (id: string) =>
    api.delete(`/api/admin/subscription-plans/${id}`),

  getCreditPricing: () =>
    api.get('/api/admin/credit-pricing'),

  createCreditPricing: (pricingData: Record<string, unknown>) =>
    api.post('/api/admin/credit-pricing', pricingData),

  updateCreditPricing: (id: string, pricingData: Record<string, unknown>) =>
    api.put(`/api/admin/credit-pricing/${id}`, pricingData),

  deleteCreditPricing: (id: string) =>
    api.delete(`/api/admin/credit-pricing/${id}`),

  getTickets: (params: Record<string, unknown> = {}) =>
    api.get('/api/admin/tickets', { params }),

  getTicket: (id: string) =>
    api.get(`/api/admin/tickets/${id}`),

  replyTicket: (id: string, message: string) =>
    api.post(`/api/admin/tickets/${id}/reply`, { message }),

  updateTicketStatus: (id: string, status: string) =>
    api.put(`/api/admin/tickets/${id}`, { status }),

  updateTicketPriority: (id: string, priority: string) =>
    api.put(`/api/admin/tickets/${id}`, { priority }),

  getTicketStats: () =>
    api.get('/api/admin/tickets/stats'),

  getWalletTickets: (params: Record<string, unknown> = {}) =>
    api.get('/api/admin/wallet-tickets', { params }),

  getWalletTicket: (id: string) =>
    api.get(`/api/admin/wallet-tickets/${id}`),

  replyWalletTicket: (id: string, message: string) =>
    api.post(`/api/admin/wallet-tickets/${id}/reply`, { message }),

  updateWalletTicket: (id: string, data: Record<string, unknown>) =>
    api.put(`/api/admin/wallet-tickets/${id}`, data),

  getWalletTicketStats: () =>
    api.get('/api/admin/wallet-tickets/stats'),
};

export const subscriptionAPI = {
  getPublicPlans: () =>
    api.get('/api/admin/subscription-plans/public'),
  getPublicCreditPricing: () =>
    api.get('/api/admin/credit-pricing/public'),
};

export const solanaPayAPI = {
  buildTransaction: (paymentId: string, account: string) =>
    api.post(`/api/solana-pay/${paymentId}`, { account }),
};

export const ethereumPayAPI = {
  buildTransaction: (paymentId: string, account: string) =>
    api.post(`/api/ethereum-pay/${paymentId}`, { account }),
};

export const bnbPayAPI = {
  buildTransaction: (paymentId: string, account: string) =>
    api.post(`/api/bnb-pay/${paymentId}`, { account }),
  confirmTransaction: (paymentId: string, txHash: string) =>
    api.post(`/api/bnb-pay/${paymentId}/confirm`, { txHash }),
};

export const tronPayAPI = {
  buildTransaction: (paymentId: string, account: string) =>
    api.post(`/api/tron-pay/${paymentId}`, { account }),
  confirmTransaction: (paymentId: string, txId: string) =>
    api.post(`/api/tron-pay/${paymentId}/confirm`, { txId }),
};

export default api;
