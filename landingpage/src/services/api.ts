import axios from 'axios';

// Get API URL from environment or use default
// Handle cases where environment variable might be undefined or empty
const getApiUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  
  // If environment variable exists and is not empty, use it
  if (envUrl && envUrl.trim() !== '') {
    return envUrl.trim();
  }
  
  // Default fallback URL
  return 'http://localhost:3001';
};

const API_URL = getApiUrl();


// Validate URL format
try {
  new URL(API_URL);
} catch (error) {
  console.error('Invalid API URL:', API_URL, error);
  throw new Error(`Invalid API URL configuration: ${API_URL}`);
}

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Subscription Plan Interface
export interface SubscriptionPlan {
  id: string;
  name: string;
  displayName: string;
  description: string;
  credits: number;
  price: number;
  currency: string;
  features: string[];
  sortOrder: number;
  isActive?: boolean; // Optional since API doesn't return this field for public endpoint
  isMonthly?: boolean; // Whether this is a monthly subscription or one-time purchase
}

// API Response Interface
interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// Subscription API
export const subscriptionAPI = {
  /**
   * Get all active subscription plans for public display
   */
  getPublicPlans: async (): Promise<SubscriptionPlan[]> => {
    try {
      const response = await api.get<ApiResponse<{ plans: SubscriptionPlan[] }>>(
        '/api/admin/subscription-plans/public'
      );
      
      if (response.data.success) {
        return response.data.data.plans;
      } else {
        console.error('Failed to fetch subscription plans:', response.data.error);
        return [];
      }
    } catch (error: any) {
      console.error('Error fetching subscription plans:', error);
      // Return empty array on error to prevent breaking the UI
      return [];
    }
  },
};

export default api;
