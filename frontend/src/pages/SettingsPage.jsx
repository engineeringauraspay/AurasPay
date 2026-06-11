import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { authAPI, paymentsAPI } from '../services/api';
import Layout from '../components/Layout';
import PlansDisplay from '../components/PlansDisplay';
import {
  User,
  Wallet,
  Save,
  Check,
  AlertCircle,
  Package,
  Star,
  Key,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Trash2,
  Building2,
  MapPin,
  Code,
  Play,
  CheckCircle,
  XCircle,
  Loader,
  Download,
  Phone,
  FileText
} from 'lucide-react';
import toast from 'react-hot-toast';
import { countries } from '../utils/countries';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const [activeTab, setActiveTab] = useState(() => {
    // Read tab from URL query parameter, default to 'account'
    const tabFromUrl = searchParams.get('tab');
    const validTabs = ['account', 'wallet', 'api'];
    return validTabs.includes(tabFromUrl) ? tabFromUrl : 'account';
  });
  const [isLoading, setIsLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState(user?.walletAddress || '');
  const [btcAddress, setBtcAddress] = useState(user?.btcAddress || '');
  const [ethAddress, setEthAddress] = useState(user?.ethAddress || '');
  const [bnbAddress, setBnbAddress] = useState(user?.bnbAddress || '');
  const [tronAddress, setTronAddress] = useState(user?.tronAddress || '');

  // Wallet change verification state
  const [walletChangeStep, setWalletChangeStep] = useState('form'); // 'form' | 'verify'
  const [walletCodeDigits, setWalletCodeDigits] = useState(['', '', '', '', '', '']);
  const [isWalletVerifying, setIsWalletVerifying] = useState(false);
  const [walletVerifyError, setWalletVerifyError] = useState('');
  const walletCodeRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  // Profile fields state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [position, setPosition] = useState(user?.position || '');
  const [location, setLocation] = useState(user?.location || '');
  const [city, setCity] = useState(user?.city || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // New onboarding fields state (with fallback to old fields for backward compatibility)
  const [legalTradeName, setLegalTradeName] = useState(user?.legalTradeName || user?.companyName || '');
  const [registeredAddress, setRegisteredAddress] = useState(user?.registeredAddress || '');
  const [companyMobile, setCompanyMobile] = useState(user?.companyMobile || '');
  const [taxNumber, setTaxNumber] = useState(user?.taxNumber || '');
  const [isUpdatingCompany, setIsUpdatingCompany] = useState(false);

  // API Key state
  const [apiKeyInfo, setApiKeyInfo] = useState(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const [newApiKey, setNewApiKey] = useState(null);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);

  // Webhook Secret state
  const [webhookSecretInfo, setWebhookSecretInfo] = useState(null);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [newWebhookSecret, setNewWebhookSecret] = useState(null);
  const [isGeneratingWebhookSecret, setIsGeneratingWebhookSecret] = useState(false);

  // API Testing state
  const [testingEndpoint, setTestingEndpoint] = useState(null);
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    setWalletAddress(user?.walletAddress || '');
    setBtcAddress(user?.btcAddress || '');
    setEthAddress(user?.ethAddress || '');
    setBnbAddress(user?.bnbAddress || '');
    setTronAddress(user?.tronAddress || '');
    // Sync profile fields (kept for backward compatibility)
    setProfileName(user?.name || '');
    setCompanyName(user?.companyName || '');
    setPosition(user?.position || '');
    setLocation(user?.location || '');
    setCity(user?.city || '');
    // Sync new onboarding fields (with fallback to old fields)
    setLegalTradeName(user?.legalTradeName || user?.companyName || '');
    setRegisteredAddress(user?.registeredAddress || '');
    setCompanyMobile(user?.companyMobile || '');
    setTaxNumber(user?.taxNumber || '');
  }, [user]);

  // Update activeTab when URL query parameter changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    const validTabs = ['account', 'wallet', 'api'];
    if (validTabs.includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'api') {
      fetchApiKeyInfo();
      fetchWebhookSecretInfo();
    }
  }, [activeTab]);

  const fetchApiKeyInfo = async () => {
    try {
      const response = await authAPI.getApiKeyInfo();
      setApiKeyInfo(response.data.data);
    } catch (error) {
      console.error('Failed to fetch API key info:', error);
    }
  };

  const validateWalletAddress = (address) => {
    // Basic Solana address validation (Base58, 32-44 characters)
    const solanaAddressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    return solanaAddressRegex.test(address);
  };

  const validateBtcAddress = (address) => {
    // Bitcoin address formats:
    // - P2PKH Legacy (1...) - 26-35 chars
    // - P2SH (3...) - 26-35 chars
    // - SegWit v0 Bech32 (bc1q...) - 42-62 chars
    // - Taproot/SegWit v1 Bech32m (bc1p...) - 62 chars
    const legacyRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
    const segwitRegex = /^bc1q[a-z0-9]{38,58}$/;  // SegWit v0
    const taprootRegex = /^bc1p[a-z0-9]{58}$/;    // Taproot (always 62 chars total)
    return legacyRegex.test(address) || segwitRegex.test(address) || taprootRegex.test(address);
  };

  const validateEthAddress = (address) => {
    // Ethereum address format: 0x followed by 40 hex characters
    const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
    return ethAddressRegex.test(address);
  };

  const validateBnbAddress = (address) => {
    // BNB address format: same as Ethereum (0x followed by 40 hex characters)
    const bnbAddressRegex = /^0x[a-fA-F0-9]{40}$/;
    return bnbAddressRegex.test(address);
  };

  const validateTronAddress = (address) => {
    // Tron address format: starts with T, 34 characters, Base58
    return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address);
  };

  const handleUpdateWallets = async (e) => {
    e.preventDefault();

    // Validate addresses if provided
    if (walletAddress.trim() && !validateWalletAddress(walletAddress)) {
      toast.error('Please enter a valid Solana wallet address');
      return;
    }

    if (btcAddress.trim() && !validateBtcAddress(btcAddress)) {
      toast.error('Please enter a valid Bitcoin wallet address');
      return;
    }

    if (ethAddress.trim() && !validateEthAddress(ethAddress)) {
      toast.error('Please enter a valid Ethereum wallet address');
      return;
    }

    if (bnbAddress.trim() && !validateBnbAddress(bnbAddress)) {
      toast.error('Please enter a valid BNB wallet address');
      return;
    }

    if (tronAddress.trim() && !validateTronAddress(tronAddress)) {
      toast.error('Please enter a valid Tron wallet address (starts with T, 34 characters)');
      return;
    }

    // At least one address should be provided
    if (!walletAddress.trim() && !btcAddress.trim() && !ethAddress.trim() && !bnbAddress.trim() && !tronAddress.trim()) {
      toast.error('Please enter at least one wallet address');
      return;
    }

    setIsLoading(true);
    try {
      const updateData = {
        walletAddress: walletAddress.trim() || null,
        btcAddress: btcAddress.trim() || null,
        ethAddress: ethAddress.trim() || null,
        bnbAddress: bnbAddress.trim() || null,
        tronAddress: tronAddress.trim() || null
      };

      await authAPI.requestWalletChange(updateData);
      setWalletChangeStep('verify');
      setWalletCodeDigits(['', '', '', '', '', '']);
      setWalletVerifyError('');
      toast.success('Verification code sent to your email!');
      setTimeout(() => walletCodeRefs[0].current?.focus(), 100);
    } catch (error) {
      console.error('Request wallet change error:', error);
      toast.error(error.response?.data?.error || 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWalletCodeInput = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...walletCodeDigits];
    newDigits[index] = digit;
    setWalletCodeDigits(newDigits);
    if (digit && index < 5) {
      walletCodeRefs[index + 1].current?.focus();
    }
  };

  const handleWalletCodeKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !walletCodeDigits[index] && index > 0) {
      walletCodeRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      walletCodeRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      walletCodeRefs[index + 1].current?.focus();
    }
  };

  const handleWalletCodePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setWalletCodeDigits(pasted.split(''));
      walletCodeRefs[5].current?.focus();
    }
  };

  const handleConfirmWalletCode = async () => {
    const code = walletCodeDigits.join('');
    if (code.length !== 6) return;

    setIsWalletVerifying(true);
    setWalletVerifyError('');
    try {
      const response = await authAPI.updateWallets({ verificationCode: code });
      const updated = response.data.data.user;
      updateUser({
        ...user,
        walletAddress: updated.walletAddress,
        btcAddress: updated.btcAddress,
        ethAddress: updated.ethAddress,
        bnbAddress: updated.bnbAddress,
        tronAddress: updated.tronAddress
      });
      setWalletChangeStep('form');
      setWalletCodeDigits(['', '', '', '', '', '']);
      toast.success('Wallet addresses updated successfully!');
    } catch (error) {
      console.error('Confirm wallet code error:', error);
      const errMsg = error.response?.data?.error || 'Invalid or expired code';
      setWalletVerifyError(errMsg);
    } finally {
      setIsWalletVerifying(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    // Validate that at least one field has a value
    if (!profileName.trim() && !companyName.trim() && !position.trim() && !location.trim() && !city.trim()) {
      toast.error('Please fill in at least one profile field');
      return;
    }

    // Validate minimum lengths for non-empty fields
    if (profileName.trim() && profileName.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    if (companyName.trim() && companyName.trim().length < 2) {
      toast.error('Business name must be at least 2 characters');
      return;
    }
    if (position.trim() && position.trim().length < 2) {
      toast.error('Position must be at least 2 characters');
      return;
    }
    if (city.trim() && city.trim().length < 2) {
      toast.error('City must be at least 2 characters');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      const updateData = {
        name: profileName.trim() || null,
        companyName: companyName.trim() || null,
        position: position.trim() || null,
        location: location.trim() || null,
        city: city.trim() || null
      };

      const response = await authAPI.updateProfile(updateData);

      // Update user in context with the response data
      if (response.data.success && response.data.data.user) {
        updateUser({
          ...user,
          ...response.data.data.user
        });
      }

      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdateCompanyInfo = async (e) => {
    e.preventDefault();

    // Validation
    if (legalTradeName.trim() && legalTradeName.trim().length < 2) {
      toast.error('Legal/Trade Name must be at least 2 characters');
      return;
    }
    if (registeredAddress.trim() && registeredAddress.trim().length < 10) {
      toast.error('Registered Address must be at least 10 characters');
      return;
    }
    if (companyMobile.trim() && !/^[+]?[\d\s\-()]+$/.test(companyMobile.trim())) {
      toast.error('Invalid company mobile number format');
      return;
    }
    if (taxNumber.trim() && !/^[A-Za-z0-9\-\s]+$/.test(taxNumber.trim())) {
      toast.error('Tax number must be alphanumeric');
      return;
    }

    setIsUpdatingCompany(true);
    try {
      const updateData = {
        legalTradeName: legalTradeName.trim() || null,
        registeredAddress: registeredAddress.trim() || null,
        companyMobile: companyMobile.trim() || null,
        taxNumber: taxNumber.trim() || null
      };

      const response = await authAPI.updateProfile(updateData);

      if (response.data.success && response.data.data.user) {
        updateUser({
          ...user,
          ...response.data.data.user
        });
      }

      toast.success('Company information updated successfully!');
    } catch (error) {
      console.error('Update company info error:', error);
      toast.error(error.response?.data?.error || 'Failed to update company information');
    } finally {
      setIsUpdatingCompany(false);
    }
  };

  const handleGenerateApiKey = async () => {
    setIsGeneratingKey(true);
    try {
      const response = await authAPI.generateApiKey();
      setNewApiKey(response.data.data.apiKey);
      setShowApiKey(true);
      await fetchApiKeyInfo();
      toast.success('API key generated successfully!');
    } catch (error) {
      console.error('Generate API key error:', error);
      toast.error(error.response?.data?.error || 'Failed to generate API key');
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleRevokeApiKey = async () => {
    if (!confirm('Are you sure you want to revoke your API key? This will break any existing integrations.')) {
      return;
    }

    try {
      await authAPI.revokeApiKey();
      setApiKeyInfo({ ...apiKeyInfo, hasApiKey: false, apiKeyMasked: null });
      setNewApiKey(null);
      setShowApiKey(false);
      toast.success('API key revoked successfully');
    } catch (error) {
      console.error('Revoke API key error:', error);
      toast.error(error.response?.data?.error || 'Failed to revoke API key');
    }
  };

  const fetchWebhookSecretInfo = async () => {
    try {
      const response = await authAPI.getWebhookSecretInfo();
      setWebhookSecretInfo(response.data.data);
    } catch (error) {
      console.error('Failed to fetch webhook secret info:', error);
    }
  };

  const handleGenerateWebhookSecret = async () => {
    setIsGeneratingWebhookSecret(true);
    try {
      const response = await authAPI.generateWebhookSecret();
      setNewWebhookSecret(response.data.data.webhookSecret);
      setShowWebhookSecret(true);
      await fetchWebhookSecretInfo();
      toast.success('Webhook secret generated successfully!');
    } catch (error) {
      console.error('Generate webhook secret error:', error);
      toast.error(error.response?.data?.error || 'Failed to generate webhook secret');
    } finally {
      setIsGeneratingWebhookSecret(false);
    }
  };

  const handleRevokeWebhookSecret = async () => {
    if (!confirm('Are you sure you want to revoke your webhook secret? This will invalidate webhook signature verification.')) {
      return;
    }

    try {
      await authAPI.revokeWebhookSecret();
      setWebhookSecretInfo({ ...webhookSecretInfo, hasWebhookSecret: false, webhookSecretMasked: null });
      setNewWebhookSecret(null);
      setShowWebhookSecret(false);
      toast.success('Webhook secret revoked successfully');
    } catch (error) {
      console.error('Revoke webhook secret error:', error);
      toast.error(error.response?.data?.error || 'Failed to revoke webhook secret');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const testApiEndpoint = async (endpoint) => {
    if (!apiKeyInfo?.hasApiKey && !newApiKey) {
      toast.error('Please generate an API key first');
      return;
    }

    setTestingEndpoint(endpoint.id);
    try {
      let response;

      // Use the newly generated API key if available, otherwise use the regular auth token
      // Note: In production, users should use their API key. For testing, we'll use the current auth token
      // since the API key is only shown once and may not be stored
      const authToken = localStorage.getItem('token');

      if (!authToken && !newApiKey) {
        throw new Error('No authentication token available');
      }

      switch (endpoint.id) {
        case 'create-payment-link':
          response = await paymentsAPI.createPaymentLink(endpoint.exampleRequest);
          break;
        case 'get-payments':
          response = await paymentsAPI.getPayments();
          break;
        case 'get-balance':
          response = await paymentsAPI.getBalance();
          break;
        case 'get-stats':
          response = await paymentsAPI.getStats();
          break;
        case 'get-supported-tokens':
          response = await paymentsAPI.getSupportedTokens();
          break;
        default:
          throw new Error('Unknown endpoint');
      }

      setTestResults({
        ...testResults,
        [endpoint.id]: {
          success: true,
          data: response.data,
          timestamp: new Date().toISOString()
        }
      });
      toast.success(`${endpoint.name} test successful!`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      const errorDetails = error.response?.data?.details || null;

      // Format validation errors if available
      let formattedError = errorMessage;
      if (errorDetails && Array.isArray(errorDetails)) {
        const validationErrors = errorDetails.map(e => `- ${e.msg} (${e.param})`).join('\n');
        formattedError = `${errorMessage}\n\nValidation Errors:\n${validationErrors}`;
      }

      setTestResults({
        ...testResults,
        [endpoint.id]: {
          success: false,
          error: formattedError,
          details: errorDetails,
          timestamp: new Date().toISOString()
        }
      });

      // Show first validation error in toast, or general error
      const toastMessage = errorDetails && errorDetails[0]
        ? `${errorMessage}: ${errorDetails[0].msg}`
        : errorMessage;
      toast.error(`Test failed: ${toastMessage}`);
    } finally {
      setTestingEndpoint(null);
    }
  };

  const tabs = [
    { id: 'account', name: t('dashboard.settings_page.tabs.account'), icon: User },
    { id: 'wallet', name: t('dashboard.settings_page.tabs.wallet'), icon: Wallet },
    { id: 'api', name: t('dashboard.settings_page.tabs.api'), icon: Key }
  ];

  // API Endpoints Configuration
  const apiEndpoints = [
    {
      id: 'create-payment-link',
      name: 'Create Payment Link',
      method: 'POST',
      path: '/api/payments/payment-link',
      description: 'Create a new payment link for accepting cryptocurrency payments',
      exampleRequest: {
        amount: 100,
        currency: 'USDC',
        network: 'solana',
        label: 'Product Purchase',
        message: 'Payment for premium subscription'
      },
      exampleResponse: {
        success: true,
        message: 'Payment link created successfully',
        data: {
          payment: {
            id: 'uuid-v4-here',
            publicId: 'pub_abc123xyz',
            amount: 100,
            currency: 'USDC',
            network: 'solana',
            label: 'Product Purchase',
            message: 'Payment for premium subscription',
            solanaPayUrl: 'solana:recipient?amount=100&label=...',
            qrCodeData: 'data:image/png;base64,...',
            status: 'pending',
            createdAt: '2024-01-01T10:00:00Z'
          },
          recipientWallet: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
          invoiceId: 'INV-1234567890-abc12345',
          publicUrl: 'https://pay.auraspay.com/pay/pub_abc123xyz',
          creditsRemaining: 99
        }
      }
    },
    {
      id: 'get-payments',
      name: 'Get All Payments',
      method: 'GET',
      path: '/api/payments',
      description: 'Retrieve a list of all your payment transactions',
      exampleRequest: null,
      exampleResponse: {
        success: true,
        data: {
          payments: [
            {
              id: 'pay_123456789',
              amount: 100,
              currency: 'USDC',
              status: 'completed',
              createdAt: '2024-01-01T10:00:00Z'
            }
          ],
          total: 1,
          page: 1,
          limit: 10
        }
      }
    },
    {
      id: 'get-payment',
      name: 'Get Payment Details',
      method: 'GET',
      path: '/api/payments/:id',
      description: 'Retrieve details of a specific payment by ID',
      exampleRequest: null,
      exampleResponse: {
        success: true,
        data: {
          id: 'pay_123456789',
          publicId: 'pub_abc123',
          amount: 100,
          currency: 'USDC',
          status: 'completed',
          transactionHash: '0x1234...',
          createdAt: '2024-01-01T10:00:00Z',
          completedAt: '2024-01-01T10:05:00Z'
        }
      }
    },
    {
      id: 'get-balance',
      name: 'Get Account Balance',
      method: 'GET',
      path: '/api/payments/balance',
      description: 'Get your current account balance across all cryptocurrencies',
      exampleRequest: null,
      exampleResponse: {
        success: true,
        data: {
          balances: [
            { currency: 'USDC', amount: 1250.50 },
            { currency: 'SOL', amount: 5.25 },
            { currency: 'BTC', amount: 0.05 }
          ],
          totalUSD: 5432.10
        }
      }
    },
    {
      id: 'get-stats',
      name: 'Get Payment Statistics',
      method: 'GET',
      path: '/api/payments/stats',
      description: 'Get statistics and analytics for your payments',
      exampleRequest: null,
      exampleResponse: {
        success: true,
        data: {
          totalPayments: 150,
          totalVolume: 45000,
          completedPayments: 142,
          pendingPayments: 8,
          averageAmount: 300
        }
      }
    },
    {
      id: 'get-supported-tokens',
      name: 'Get Supported Tokens',
      method: 'GET',
      path: '/api/payments/supported-tokens',
      description: 'Get a list of all supported cryptocurrencies and tokens',
      exampleRequest: null,
      exampleResponse: {
        success: true,
        data: {
          tokens: [
            { symbol: 'SOL', name: 'Solana', network: 'Solana' },
            { symbol: 'USDC', name: 'USD Coin', network: 'Solana' },
            { symbol: 'USDT', name: 'Tether', network: 'Solana' },
            { symbol: 'BTC', name: 'Bitcoin', network: 'Bitcoin' },
            { symbol: 'ETH', name: 'Ethereum', network: 'Ethereum' },
            { symbol: 'BNB', name: 'BNB', network: 'BNB Smart Chain' }
          ]
        }
      }
    }
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-cyan-300">{t('dashboard.settings_page.title')}</h1>
          <p className="text-gray-400 mt-2">{t('dashboard.settings_page.subtitle')}</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-700 overflow-x-auto">
          <nav className="-mb-px flex gap-4 md:gap-8 min-w-max md:min-w-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-2 md:px-1 border-b-2 font-medium text-sm flex items-center gap-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-cyan-500 text-cyan-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700">
          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="h-6 w-6 text-cyan-400" />
                <h2 className="text-xl font-semibold text-cyan-300">{t('dashboard.settings_page.account_tab.title')}</h2>
              </div>

              {/* Read-only account info */}
              <div className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('dashboard.settings_page.account_tab.email_label')}
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-400"
                  />
                  <p className="text-xs text-gray-400 mt-1">{t('dashboard.settings_page.account_tab.email_help')}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      {t('dashboard.settings_page.account_tab.status_label')}
                    </label>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">{t('dashboard.settings_page.account_tab.status_active')}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      {t('dashboard.settings_page.account_tab.member_since')}
                    </label>
                    <p className="text-sm text-cyan-300">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>


              {/* Company Information Section */}
              <div className="border-t border-gray-700 pt-6 mt-6">
                <div className="flex items-center gap-3 mb-6">
                  <Building2 className="h-5 w-5 text-blue-400" />
                  <div>
                    <h3 className="text-lg font-medium text-blue-300">Company Information</h3>
                    <p className="text-sm text-gray-400">Legal and business details</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateCompanyInfo} className="space-y-4">
                  {/* Legal/Trade Name */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                      <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                      Legal / Trade Name
                    </label>
                    <input
                      type="text"
                      value={legalTradeName}
                      onChange={(e) => setLegalTradeName(e.target.value)}
                      placeholder="Tech Solutions LLC"
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isUpdatingCompany}
                    />
                  </div>

                  {/* Registered Address */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      Registered Business Address
                    </label>
                    <textarea
                      value={registeredAddress}
                      onChange={(e) => setRegisteredAddress(e.target.value)}
                      placeholder="123 Main Street, Suite 100, City, State, ZIP Code"
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      disabled={isUpdatingCompany}
                    />
                  </div>

                  {/* Company Mobile */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      Company Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={companyMobile}
                      onChange={(e) => setCompanyMobile(e.target.value)}
                      placeholder="+1 555-123-4567"
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isUpdatingCompany}
                    />
                  </div>

                  {/* Tax Number */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                      <FileText className="w-4 h-4 mr-2 text-gray-400" />
                      Tax Number <span className="text-gray-500 text-xs ml-1">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={taxNumber}
                      onChange={(e) => setTaxNumber(e.target.value)}
                      placeholder="123-45-6789 or VAT ID"
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isUpdatingCompany}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdatingCompany}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isUpdatingCompany ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Updating...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Update Company Information</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* Wallet Tab */}
          {activeTab === 'wallet' && (
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <Wallet className="h-6 w-6 text-cyan-400" />
                <h2 className="text-xl font-semibold text-cyan-300">{t('dashboard.settings_page.wallet_tab.title')}</h2>
              </div>

              <form onSubmit={handleUpdateWallets} className="space-y-6">
                {/* Solana Wallet Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Solana Wallet Address (SOL/USDC/USDT)
                  </label>
                  <input
                    type="text"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="Enter your Solana wallet address (e.g., 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU)"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    For receiving SOL, USDC, and USDT payments
                  </p>
                </div>

                {/* Bitcoin Wallet Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bitcoin Wallet Address (BTC)
                  </label>
                  <input
                    type="text"
                    value={btcAddress}
                    onChange={(e) => setBtcAddress(e.target.value)}
                    placeholder="Enter your Bitcoin wallet address (e.g., bc1p..., bc1q..., 1..., or 3...)"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    For receiving Bitcoin payments
                  </p>
                </div>

                {/* Ethereum Wallet Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Ethereum Wallet Address (ETH/USDC/USDT)
                  </label>
                  <input
                    type="text"
                    value={ethAddress}
                    onChange={(e) => setEthAddress(e.target.value)}
                    placeholder="Enter your Ethereum wallet address (e.g., 0x742d35Cc6634C0532925a3b8D4C9db96590c6C87)"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    For receiving ETH, USDC, and USDT (ERC-20) payments
                  </p>
                </div>

                {/* BNB Wallet Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    BNB Smart Chain Wallet Address (BNB/USDC/USDT)
                  </label>
                  <input
                    type="text"
                    value={bnbAddress}
                    onChange={(e) => setBnbAddress(e.target.value)}
                    placeholder="Enter your BNB wallet address (e.g., 0x742d35Cc6634C0532925a3b8D4C9db96590c6C87)"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    For receiving BNB, USDC, and USDT (BEP-20) payments on Binance Smart Chain
                  </p>
                </div>

                {/* Tron Wallet Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tron Wallet Address (TRX/USDT TRC-20)
                  </label>
                  <input
                    type="text"
                    value={tronAddress}
                    onChange={(e) => setTronAddress(e.target.value)}
                    placeholder="Enter your Tron wallet address (e.g., TXFBqBbqJommqZf7G7pMF8...)"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    For receiving TRX and USDT (TRC-20) payments on the Tron network. Starts with T, 34 characters.
                  </p>
                </div>

                <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-cyan-400 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-cyan-300">Important</h3>
                      <p className="text-sm text-cyan-200 mt-1">
                        Make sure you own these wallet addresses. All payments will be sent directly to these addresses.
                        AURAS Pay does not hold or control your funds. You can set addresses for any or all supported networks.
                        Note: BNB and Ethereum use the same address format - you can use the same address for both if desired.
                      </p>
                    </div>
                  </div>
                </div>

                {walletChangeStep === 'form' ? (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-cyan-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-cyan-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Sending verification code...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{t('dashboard.settings_page.wallet_tab.update_button')}</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-4 border border-cyan-700/50 rounded-lg p-5 bg-cyan-900/10">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-cyan-300">Enter the 6-digit code sent to your email</p>
                      <button
                        type="button"
                        onClick={() => { setWalletChangeStep('form'); setWalletVerifyError(''); }}
                        className="text-xs text-gray-400 hover:text-gray-200 underline"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-center gap-2">
                        {walletCodeDigits.map((digit, i) => (
                          <input
                            key={i}
                            ref={walletCodeRefs[i]}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleWalletCodeInput(i, e.target.value)}
                            onKeyDown={(e) => handleWalletCodeKeyDown(i, e)}
                            onPaste={i === 0 ? handleWalletCodePaste : undefined}
                            className="w-11 h-14 text-center text-xl font-bold border border-gray-600 rounded-lg bg-gray-700 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 caret-transparent"
                          />
                        ))}
                      </div>

                      {walletVerifyError && (
                        <div className="flex items-center gap-2 text-red-400 text-sm">
                          <AlertCircle className="h-4 w-4 flex-shrink-0" />
                          <span>{walletVerifyError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleConfirmWalletCode}
                        disabled={isWalletVerifying || walletCodeDigits.join('').length !== 6}
                        className="w-full bg-cyan-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                      >
                        {isWalletVerifying ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Confirm Wallet Change</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* API Integration Tab */}
          {activeTab === 'api' && (
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <Key className="h-6 w-6 text-cyan-400" />
                <h2 className="text-xl font-semibold text-cyan-300">{t('dashboard.settings_page.api_tab.title')}</h2>
              </div>

              <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Key className="h-5 w-5 text-cyan-400 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-cyan-300">{t('dashboard.settings_page.api_tab.intro.title')}</h3>
                    <p className="text-sm text-cyan-200 mt-1">
                      {t('dashboard.settings_page.api_tab.intro.description')}
                    </p>
                  </div>
                </div>
              </div>

              {/* API Key Management */}
              <div className="space-y-6">
                {apiKeyInfo && apiKeyInfo.hasApiKey ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        {t('dashboard.settings_page.api_tab.api_key_label')}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type={showApiKey ? 'text' : 'password'}
                          value={newApiKey || (showApiKey ? 'Loading...' : apiKeyInfo.apiKeyMasked)}
                          readOnly
                          className="flex-1 px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-cyan-300 font-mono text-sm"
                        />
                        <button
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="p-2 text-gray-400 hover:text-gray-300"
                          title={showApiKey ? t('dashboard.settings_page.api_tab.hide_api_key') : t('dashboard.settings_page.api_tab.show_api_key')}
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(newApiKey || apiKeyInfo.apiKeyMasked)}
                          className="p-2 text-cyan-400 hover:text-cyan-300"
                          title={t('dashboard.settings_page.api_tab.copy_to_clipboard')}
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                      {newApiKey && (
                        <div className="mt-2 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-yellow-400 mt-0.5" />
                            <p className="text-sm text-yellow-200">
                              <strong>{t('dashboard.settings_page.api_tab.important_warning.title')}</strong> {t('dashboard.settings_page.api_tab.important_warning.message')}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-700 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-400" />
                          <span className="text-sm font-medium text-gray-300">{t('dashboard.settings_page.api_tab.status_label')}</span>
                        </div>
                        <p className="text-sm text-green-400 mt-1">{t('dashboard.settings_page.api_tab.status_active')}</p>
                      </div>

                      <div className="bg-gray-700 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-purple-400" />
                          <span className="text-sm font-medium text-gray-300">{t('dashboard.settings_page.api_tab.api_calls_label')}</span>
                        </div>
                        <p className="text-sm text-purple-400 mt-1">{apiKeyInfo.totalApiCalls || 0} {t('dashboard.settings_page.api_tab.api_calls_total')}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={handleGenerateApiKey}
                        disabled={isGeneratingKey}
                        className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingKey ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>{t('dashboard.settings_page.api_tab.api_key_section.generating')}</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-4 w-4" />
                            <span>{t('dashboard.settings_page.api_tab.api_key_section.generate_new_key')}</span>
                          </>
                        )}
                      </button>
                      
                      <button
                        onClick={handleRevokeApiKey}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>{t('dashboard.settings_page.api_tab.api_key_section.revoke_key')}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-cyan-300 mb-2">{t('dashboard.settings_page.api_tab.api_key_section.no_key_title')}</h3>
                    <p className="text-sm text-gray-500 mb-6">{t('dashboard.settings_page.api_tab.api_key_section.no_key_description')}</p>
                    
                    <button
                      onClick={handleGenerateApiKey}
                      disabled={isGeneratingKey}
                      className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
                    >
                      {isGeneratingKey ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>{t('dashboard.settings_page.api_tab.api_key_section.generating')}</span>
                        </>
                      ) : (
                        <>
                          <Key className="h-4 w-4" />
                          <span>{t('dashboard.settings_page.api_tab.api_key_section.generate_button')}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Webhook Secret Management */}
              <div className="mt-8 border-t border-gray-700 pt-8">
                <h3 className="text-lg font-medium text-cyan-300 mb-4">{t('dashboard.settings_page.api_tab.webhook_section.title')}</h3>
                <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Key className="h-5 w-5 text-cyan-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-cyan-300">{t('dashboard.settings_page.api_tab.webhook_section.verification_title')}</h4>
                      <p className="text-sm text-cyan-200 mt-1">
                        {t('dashboard.settings_page.api_tab.webhook_description')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {webhookSecretInfo && webhookSecretInfo.hasWebhookSecret ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          {t('dashboard.settings_page.api_tab.webhook_label')}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type={showWebhookSecret ? 'text' : 'password'}
                            value={newWebhookSecret || (showWebhookSecret ? 'Loading...' : webhookSecretInfo.webhookSecretMasked)}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-cyan-300 font-mono text-sm"
                          />
                          <button
                            onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                            className="p-2 text-gray-400 hover:text-gray-300"
                            title={showWebhookSecret ? t('dashboard.settings_page.api_tab.hide_webhook_secret') : t('dashboard.settings_page.api_tab.show_webhook_secret')}
                          >
                            {showWebhookSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => copyToClipboard(newWebhookSecret || webhookSecretInfo.webhookSecretMasked)}
                            className="p-2 text-cyan-400 hover:text-cyan-300"
                            title={t('dashboard.settings_page.api_tab.copy_to_clipboard')}
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                        {newWebhookSecret && (
                          <div className="mt-2 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 text-yellow-400 mt-0.5" />
                              <p className="text-sm text-yellow-200">
                                <strong>{t('dashboard.settings_page.api_tab.webhook_important_warning.title')}</strong> {t('dashboard.settings_page.api_tab.webhook_important_warning.message')}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={handleGenerateWebhookSecret}
                          disabled={isGeneratingWebhookSecret}
                          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingWebhookSecret ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              <span>{t('dashboard.settings_page.api_tab.webhook_section.generating')}</span>
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-4 w-4" />
                              <span>{t('dashboard.settings_page.api_tab.webhook_section.generate_new_secret')}</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={handleRevokeWebhookSecret}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>{t('dashboard.settings_page.api_tab.webhook_section.revoke_secret')}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h4 className="text-lg font-medium text-cyan-300 mb-2">{t('dashboard.settings_page.api_tab.webhook_section.no_secret_title')}</h4>
                      <p className="text-sm text-gray-500 mb-6">{t('dashboard.settings_page.api_tab.webhook_section.no_secret_description')}</p>

                      <button
                        onClick={handleGenerateWebhookSecret}
                        disabled={isGeneratingWebhookSecret}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
                      >
                        {isGeneratingWebhookSecret ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>{t('dashboard.settings_page.api_tab.webhook_section.generating')}</span>
                          </>
                        ) : (
                          <>
                            <Key className="h-4 w-4" />
                            <span>{t('dashboard.settings_page.api_tab.webhook_section.generate_button')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* API Endpoints Reference */}
              <div className="mt-8 border-t border-gray-700 pt-8">
                <div className="flex items-center gap-3 mb-6">
                  <Code className="h-6 w-6 text-cyan-400" />
                  <h3 className="text-lg font-medium text-cyan-300">API Endpoints</h3>
                </div>

                {/* Testing Info */}
                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-300">Testing API Endpoints</h4>
                      <p className="text-sm text-blue-200 mt-1">
                        To test the Create Payment Link endpoint, make sure you have configured your wallet address in the Wallet Settings tab.
                        The test will use your current authentication token to make API calls.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {apiEndpoints.map((endpoint) => (
                    <div key={endpoint.id} className="bg-gray-700 rounded-lg p-6">
                      {/* Endpoint Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              endpoint.method === 'POST' ? 'bg-green-600 text-white' :
                              endpoint.method === 'GET' ? 'bg-blue-600 text-white' :
                              endpoint.method === 'PUT' ? 'bg-yellow-600 text-white' :
                              'bg-red-600 text-white'
                            }`}>
                              {endpoint.method}
                            </span>
                            <code className="text-cyan-300 font-mono text-sm">{endpoint.path}</code>
                          </div>
                          <h4 className="text-base font-medium text-gray-200 mb-1">{endpoint.name}</h4>
                          <p className="text-sm text-gray-400">{endpoint.description}</p>
                        </div>

                        {/* Test Button */}
                        {endpoint.id !== 'get-payment' && (
                          <button
                            onClick={() => testApiEndpoint(endpoint)}
                            disabled={testingEndpoint === endpoint.id || !apiKeyInfo?.hasApiKey}
                            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ml-4"
                          >
                            {testingEndpoint === endpoint.id ? (
                              <>
                                <Loader className="h-4 w-4 animate-spin" />
                                <span>Testing...</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4" />
                                <span>Test</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Example Request */}
                      {endpoint.exampleRequest && (
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-medium text-gray-300">Example Request</label>
                            <button
                              onClick={() => copyToClipboard(JSON.stringify(endpoint.exampleRequest, null, 2))}
                              className="text-cyan-400 hover:text-cyan-300 flex-shrink-0"
                              title="Copy to clipboard"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="bg-gray-900 rounded p-3 overflow-x-auto max-h-64 overflow-y-auto">
                            <pre className="text-green-400 text-xs font-mono whitespace-pre-wrap break-words">
                              {JSON.stringify(endpoint.exampleRequest, null, 2)}
                            </pre>
                          </div>
                        </div>
                      )}

                      {/* Example Response */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-medium text-gray-300">Example Response</label>
                          <button
                            onClick={() => copyToClipboard(JSON.stringify(endpoint.exampleResponse, null, 2))}
                            className="text-cyan-400 hover:text-cyan-300 flex-shrink-0"
                            title="Copy to clipboard"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="bg-gray-900 rounded p-3 overflow-x-auto max-h-64 overflow-y-auto">
                          <pre className="text-blue-400 text-xs font-mono whitespace-pre-wrap break-words">
                            {JSON.stringify(endpoint.exampleResponse, null, 2)}
                          </pre>
                        </div>
                      </div>

                      {/* Test Result */}
                      {testResults[endpoint.id] && (
                        <div className={`mt-4 p-4 rounded-lg border ${
                          testResults[endpoint.id].success
                            ? 'bg-green-900/20 border-green-700/50'
                            : 'bg-red-900/20 border-red-700/50'
                        }`}>
                          <div className="flex items-start gap-3">
                            {testResults[endpoint.id].success ? (
                              <CheckCircle className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <h5 className={`text-sm font-medium mb-1 ${
                                testResults[endpoint.id].success ? 'text-green-300' : 'text-red-300'
                              }`}>
                                {testResults[endpoint.id].success ? 'Test Successful' : 'Test Failed'}
                              </h5>
                              <p className="text-xs text-gray-400 mb-2">
                                {new Date(testResults[endpoint.id].timestamp).toLocaleString()}
                              </p>
                              <div className="bg-gray-900 rounded p-3 overflow-x-auto max-h-96 overflow-y-auto">
                                <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap break-words">
                                  {testResults[endpoint.id].success
                                    ? JSON.stringify(testResults[endpoint.id].data, null, 2)
                                    : testResults[endpoint.id].error
                                  }
                                </pre>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* cURL Example */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-medium text-gray-300">cURL Example</label>
                          <button
                            onClick={() => {
                              const curlCommand = `curl -X ${endpoint.method} \\
  ${API_URL || 'https://api.auraspay.com'}${endpoint.path} \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"${
    endpoint.exampleRequest ? ` \\\n  -d '${JSON.stringify(endpoint.exampleRequest)}'` : ''
  }`;
                              copyToClipboard(curlCommand);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 flex-shrink-0"
                            title="Copy cURL command"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="bg-gray-900 rounded p-3 overflow-x-auto max-h-48 overflow-y-auto">
                          <pre className="text-yellow-400 text-xs font-mono whitespace-pre-wrap break-all">
{`curl -X ${endpoint.method} \\
  ${API_URL || 'https://api.auraspay.com'}${endpoint.path} \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"${
  endpoint.exampleRequest ? ` \\\n  -d '${JSON.stringify(endpoint.exampleRequest)}'` : ''
}`}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* API Documentation */}
              <div className="mt-8 border-t border-gray-700 pt-8">
                <h3 className="text-lg font-medium text-cyan-300 mb-4">{t('dashboard.settings_page.api_tab.api_documentation.title')}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-cyan-300 mb-2">{t('dashboard.settings_page.api_tab.quick_start.title')}</h4>
                    <p className="text-sm text-gray-300 mb-3">
                      {t('dashboard.settings_page.api_tab.quick_start.description')}
                    </p>
                    <div className="bg-gray-900 rounded text-green-400 text-xs p-3 font-mono overflow-x-auto">
                      <div className="whitespace-nowrap">POST /api/v1/payment-links</div>
                      <div className="whitespace-nowrap">Authorization: Bearer YOUR_API_KEY</div>
                    </div>
                  </div>

                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-cyan-300 mb-2">{t('dashboard.settings_page.api_tab.rate_limits.title')}</h4>
                    <ul className="text-sm text-gray-300 space-y-1">
                      <li>• {t('dashboard.settings_page.api_tab.rate_limits.items.0')}</li>
                      <li>• {t('dashboard.settings_page.api_tab.rate_limits.items.1')}</li>
                      <li>• {t('dashboard.settings_page.api_tab.rate_limits.items.2')}</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <a
                    href="/api-docs"
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-medium"
                  >
                    {t('dashboard.settings_page.api_tab.view_full_docs')}
                  </a>
                  <a
                    href="/api-examples"
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-medium"
                  >
                    {t('dashboard.settings_page.api_tab.code_examples')}
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
