import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { authAPI, creditsAPI, paymentsAPI } from '../services/api';
import {
  CreditCard,
  Check,
  AlertCircle,
  Package,
  Star,
  Wallet,
  RefreshCw,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import paylogo from '../assets/paylogo.png';

export default function PlansDisplay({
  showHeader = true,
  showCurrentPlanBadge = true,
  compactMode = false
}) {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [customCredits, setCustomCredits] = useState(5);
  const [creditPackages, setCreditPackages] = useState([]);
  const [creditPricing, setCreditPricing] = useState([]);
  const [isLoadingPricing, setIsLoadingPricing] = useState(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState('usd');

  // USD to AED conversion rate
  const USD_TO_AED_RATE = 3.67;

  // Helper function to format price with currency
  const formatPrice = (usdPrice) => {
    if (selectedCurrency === 'aed') {
      const aedPrice = (usdPrice * USD_TO_AED_RATE).toFixed(2);
      return `${aedPrice} د.إ`;
    }
    return `$${usdPrice}`;
  };

  // Helper function to get numeric price for calculations
  const getPrice = (usdPrice) => {
    if (selectedCurrency === 'aed') {
      return (usdPrice * USD_TO_AED_RATE).toFixed(2);
    }
    return usdPrice;
  };

  useEffect(() => {
    fetchPricingData();
  }, []);

  const fetchPricingData = async () => {
    setIsLoadingPricing(true);
    try {
      // Fetch subscription plans and credit pricing from API
      const [plansResponse, pricingResponse] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/subscription-plans/public`),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/credit-pricing/public`)
      ]);

      if (plansResponse.ok && pricingResponse.ok) {
        const plansData = await plansResponse.json();
        const pricingData = await pricingResponse.json();

        // Format subscription plans for display
        const formattedPlans = plansData.data.plans
          .filter(plan => plan.isMonthly)
          .map(plan => ({
            id: plan.name,
            name: plan.displayName,
            credits: plan.credits,
            price: plan.price,
            pricePerCredit: plan.price / plan.credits,
            popular: plan.name === 'starter',
            description: plan.description,
            savings: 'Monthly Subscription',
            isMonthly: true,
            allowsApiKey: true
          }));

        // Format credit pricing options
        const formattedPricing = pricingData.data.pricings.map(pricing => ({
          id: pricing.name,
          name: pricing.displayName,
          credits: 'Custom',
          price: 'Variable',
          pricePerCredit: pricing.pricePerCredit,
          popular: false,
          description: pricing.description || `$${pricing.pricePerCredit} per credit`,
          isCustom: true,
          isMonthly: false,
          allowsApiKey: true,
          minCredits: pricing.minCredits,
          maxCredits: pricing.maxCredits,
          allowedFor: pricing.allowedFor,
          subscriptionTier: pricing.subscriptionTier
        }));

        const allPackages = [...formattedPlans, ...formattedPricing];
        setCreditPackages(allPackages);
        setCreditPricing(pricingData.data.pricings);
      } else {
        toast.error('Failed to load pricing plans');
      }
    } catch (error) {
      console.error('Failed to fetch pricing data:', error);
      toast.error('Failed to load pricing information');
    } finally {
      setIsLoadingPricing(false);
    }
  };

  const handlePurchaseCredits = async (packageId, paymentMethod = 'stripe', network = null) => {
    setIsPurchasing(true);
    try {
      const requestData = { package: packageId };

      const pkg = creditPackages.find(p => p.id === packageId);
      if (pkg && pkg.isCustom) {
        const minCredits = pkg.minCredits || 5;
        const maxCredits = pkg.maxCredits || 1000;
        if (customCredits < minCredits || customCredits > maxCredits) {
          toast.error(t('dashboard.plans_display.alerts.credits_range_error').replace('{min}', minCredits).replace('{max}', maxCredits));
          setIsPurchasing(false);
          return;
        }
        requestData.credits = customCredits;
      }

      if (paymentMethod === 'crypto') {
        const selectedNetwork = network || 'SOL';
        requestData.network = selectedNetwork;
        const response = await creditsAPI.purchaseCreditsWithCrypto(requestData);

        if (response.data.success) {
          // Show payment dialog instead of redirecting
          setPaymentData(response.data.data);
          setShowPaymentDialog(true);
          toast.success('Payment link created! Scan QR code or copy payment URL');
        } else {
          toast.error('Failed to initiate crypto payment');
        }
      } else {
        // Add currency to request data
        requestData.currency = selectedCurrency;
        const response = await creditsAPI.purchaseCredits(requestData);

        if (response.data.success) {
          window.location.href = response.data.data.sessionUrl;
        } else {
          toast.error('Failed to initiate payment');
        }
      }
    } catch (error) {
      console.error('Purchase credits error:', error);
      toast.error(error.response?.data?.error || 'Failed to process payment');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleSubscribeMonthly = async (planName) => {
    setIsPurchasing(true);
    try {
      const response = await authAPI.subscribeMonthly(planName, selectedCurrency);

      if (response.data.success) {
        window.location.href = response.data.data.sessionUrl;
      } else {
        toast.error('Failed to start subscription');
      }
    } catch (error) {
      console.error('Start subscription error:', error);
      toast.error(error.response?.data?.error || 'Failed to start subscription');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm(t('dashboard.plans_display.alerts.cancel_confirmation'))) {
      return;
    }

    try {
      const response = await authAPI.cancelSubscription();

      if (response.data.success) {
        toast.success(response.data.message);
        const profileResponse = await authAPI.getProfile();
        updateUser(profileResponse.data.data);
      } else {
        toast.error('Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Cancel subscription error:', error);
      toast.error(error.response?.data?.error || 'Failed to cancel subscription');
    }
  };

  const handleReactivateSubscription = async () => {
    try {
      const response = await authAPI.reactivateSubscription();

      if (response.data.success) {
        toast.success(response.data.message);
        const profileResponse = await authAPI.getProfile();
        updateUser(profileResponse.data.data);
      } else {
        toast.error('Failed to reactivate subscription');
      }
    } catch (error) {
      console.error('Reactivate subscription error:', error);
      toast.error(error.response?.data?.error || 'Failed to reactivate subscription');
    }
  };

  return (
    <div className={compactMode ? '' : 'p-6'}>
      {/* Header with credit balance */}
      {showHeader && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-cyan-400" />
            <h2 className="text-xl font-semibold text-cyan-300">{t('dashboard.plans_display.header.title')}</h2>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">{t('dashboard.plans_display.header.current_balance')}</p>
            <p className="text-2xl font-bold text-cyan-400">{user?.transactionCredits || 0} {t('dashboard.plans_display.header.credits')}</p>
          </div>
        </div>
      )}

      {/* Currency Selector */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setSelectedCurrency('usd')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              selectedCurrency === 'usd'
                ? 'bg-cyan-600 text-white shadow-lg'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            USD ($)
          </button>
          <button
            onClick={() => setSelectedCurrency('aed')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              selectedCurrency === 'aed'
                ? 'bg-cyan-600 text-white shadow-lg'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            AED (د.إ)
          </button>
        </div>
      </div>

      {/* How Credits Work */}
      <div className="bg-gray-700 rounded-lg p-4 mb-8">
        <h3 className="text-sm font-medium text-cyan-300 mb-2">{t('dashboard.plans_display.how_credits_work.title')}</h3>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• {t('dashboard.plans_display.how_credits_work.point_1')}</li>
          <li>• {t('dashboard.plans_display.how_credits_work.point_2')}</li>
          <li>• {t('dashboard.plans_display.how_credits_work.point_3')}</li>
          <li>• {t('dashboard.plans_display.how_credits_work.point_4')}</li>
        </ul>
      </div>

      {/* Current Subscription Status */}
      {showCurrentPlanBadge && (user?.subscriptionStatus === 'ACTIVE' || user?.subscriptionStatus === 'TRIALING' || user?.cancelAtPeriodEnd) && (
        <div className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border-2 border-cyan-500/50 rounded-lg p-4 md:p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Package className="h-6 w-6 text-cyan-400" />
                <h3 className="text-lg font-semibold text-cyan-300">
                  {t('dashboard.plans_display.current_plan.title')}: {user?.subscriptionTier?.charAt(0) + user?.subscriptionTier?.slice(1).toLowerCase()}
                </h3>
                {user?.subscriptionStatus === 'TRIALING' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-500/50">
                    {t('dashboard.plans_display.current_plan.free_trial_badge')}
                  </span>
                )}
                {user?.cancelAtPeriodEnd && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-900/30 text-orange-400 border border-orange-500/50">
                    {t('dashboard.plans_display.current_plan.cancels_soon_badge')}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mt-4">
                <div>
                  <p className="text-xs text-gray-400">{t('dashboard.plans_display.current_plan.status_label')}</p>
                  <p className="text-sm font-medium text-gray-200">
                    {user?.subscriptionStatus === 'TRIALING' ? t('dashboard.plans_display.current_plan.in_trial') : t('dashboard.plans_display.current_plan.active')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('dashboard.plans_display.current_plan.credits_label')}</p>
                  <p className="text-sm font-medium text-cyan-300">
                    {user?.transactionCredits || 0} / {user?.monthlyCredits || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">
                    {user?.subscriptionStatus === 'TRIALING' ? t('dashboard.plans_display.current_plan.trial_ends') : t('dashboard.plans_display.current_plan.next_billing')}
                  </p>
                  <p className="text-sm font-medium text-gray-200">
                    {user?.trialEndsAt
                      ? new Date(user.trialEndsAt).toLocaleDateString()
                      : user?.currentPeriodEnd
                      ? new Date(user.currentPeriodEnd).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col space-y-2 min-w-[140px]">
              {user?.cancelAtPeriodEnd ? (
                <button
                  onClick={handleReactivateSubscription}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{t('dashboard.plans_display.current_plan.reactivate_button')}</span>
                </button>
              ) : (
                <button
                  onClick={handleCancelSubscription}
                  className="px-4 py-2 bg-red-600/80 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t('dashboard.plans_display.current_plan.cancel_plan_button')}</span>
                </button>
              )}
            </div>
          </div>
          {user?.cancelAtPeriodEnd && (
            <div className="mt-4 bg-orange-900/20 border border-orange-500/30 rounded-lg p-3">
              <p className="text-sm text-orange-300">
                {t('dashboard.plans_display.current_plan.cancel_notice')}{' '}
                <strong>
                  {user?.currentPeriodEnd
                    ? new Date(user.currentPeriodEnd).toLocaleDateString()
                    : t('dashboard.plans_display.current_plan.period_end')}
                </strong>
                . {t('dashboard.plans_display.current_plan.cancel_notice_end')}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Credit Packages */}
      <div>
        {isLoadingPricing ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mx-auto"></div>
            <p className="text-gray-400 mt-2">{t('dashboard.plans_display.loading')}</p>
          </div>
        ) : (
          <>
            {/* Monthly Subscription Plans Section */}
            {creditPackages.some(pkg => pkg.isMonthly) && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-medium text-cyan-300">{t('dashboard.plans_display.monthly_plans.title')}</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  {t('dashboard.plans_display.monthly_plans.subtitle')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {creditPackages
                    .filter(pkg => pkg.isMonthly)
                    .map((pkg) => {
                      const isCurrentPlan = pkg.id.toUpperCase() === user?.subscriptionTier &&
                                           (user?.subscriptionStatus === 'ACTIVE' || user?.subscriptionStatus === 'TRIALING');

                      const planTiers = { 'starter': 1, 'growth': 2, 'enterprise': 3 };
                      const currentTier = planTiers[user?.subscriptionTier?.toLowerCase()] || 0;
                      const thisTier = planTiers[pkg.id.toLowerCase()] || 0;
                      const isUpgrade = thisTier > currentTier && (user?.subscriptionStatus === 'ACTIVE' || user?.subscriptionStatus === 'TRIALING');

                      const planFeatures = {
                        starter: [
                          `${pkg.credits} Credits/Month`,
                          "Full API Access",
                          "Payment Links & QR Codes",
                          "Advanced Dashboard & Analytics",
                          "Email Support",
                          "Credits Reset Monthly",
                          "Integration Support"
                        ],
                        growth: [
                          `${pkg.credits} Credits/Month`,
                          "Full API Access & Webhooks",
                          "Custom Payment Pages",
                          "Advanced Dashboard & Analytics",
                          "Priority Support",
                          "Credits Reset Monthly",
                          "Bulk Transaction Reports"
                        ],
                        enterprise: [
                          `${pkg.credits} Credits/Month`,
                          "Full API Access & Webhooks",
                          "White-label Payment Pages",
                          "Custom Integration Support",
                          "Dedicated Account Manager",
                          "Credits Reset Monthly",
                          "Advanced Fraud Protection",
                          "Custom Reporting & Analytics"
                        ]
                      };
                      const features = planFeatures[pkg.id] || [];

                      return (
                        <div
                          key={pkg.id}
                          className={`relative bg-gradient-to-br from-gray-700 to-gray-800 border-2 rounded-lg p-6 flex flex-col transition-transform hover:scale-105 ${
                            isCurrentPlan
                              ? 'border-green-500 shadow-lg shadow-green-500/20'
                              : pkg.popular
                              ? 'border-cyan-500 shadow-lg shadow-cyan-500/20'
                              : 'border-gray-600'
                          }`}
                        >
                          {isCurrentPlan ? (
                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                              <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                                {t('dashboard.plans_display.monthly_plans.current_plan_badge')}
                              </span>
                            </div>
                          ) : pkg.popular && !isUpgrade && (
                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                              <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                                {t('dashboard.plans_display.monthly_plans.most_popular')}
                              </span>
                            </div>
                          )}
                          <div className="text-center flex-1 flex flex-col">
                            <h4 className="text-xl font-bold text-white mb-2">{pkg.name}</h4>
                            <div className="mb-4">
                              <span className="text-3xl font-bold text-cyan-400">{formatPrice(pkg.price)}</span>
                              <span className="text-gray-400">{t('dashboard.plans_display.monthly_plans.per_month')}</span>
                            </div>
                            <p className="text-sm text-gray-400 mb-6">{pkg.description}</p>

                            <div className="mb-6 text-left flex-1">
                              <ul className="space-y-3">
                                {features.map((feature, index) => (
                                  <li key={index} className="flex items-start text-sm text-gray-300">
                                    <Check className="h-4 w-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" />
                                    <span>{feature}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-3">
                              {isCurrentPlan ? (
                                <div className="w-full py-4 px-4 rounded-lg font-medium bg-green-600/20 border-2 border-green-500/50 text-green-400 flex items-center justify-center gap-2">
                                  <Check className="h-5 w-5" />
                                  <span className="font-bold">{t('dashboard.plans_display.monthly_plans.your_current_plan')}</span>
                                </div>
                              ) : isUpgrade ? (
                                <>
                                  <button
                                    onClick={() => handleSubscribeMonthly(pkg.id)}
                                    disabled={isPurchasing}
                                    className="w-full py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-700 hover:to-red-700 shadow-lg shadow-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center space-y-1"
                                  >
                                    {isPurchasing ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                        <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-2">
                                          <CreditCard className="h-4 w-4" />
                                          <span className="font-bold">Pay with Card</span>
                                        </div>
                                        <span className="text-xs opacity-90">{formatPrice(pkg.price)}{t('dashboard.plans_display.monthly_plans.per_month')} • {t('dashboard.plans_display.monthly_plans.immediate_access')}</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => handlePurchaseCredits(pkg.id, 'crypto')}
                                    disabled={isPurchasing}
                                    className="w-full py-3 px-4 rounded-lg font-medium transition-colors bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                  >
                                    {isPurchasing ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                        <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Wallet className="h-4 w-4" />
                                        <span>Pay with Crypto</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleSubscribeMonthly(pkg.id)}
                                    disabled={isPurchasing}
                                    className={`w-full py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                                      pkg.popular
                                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-700 hover:to-blue-700 shadow-lg shadow-cyan-500/30'
                                        : 'bg-gradient-to-r from-gray-600 to-gray-700 text-gray-200 hover:from-gray-500 hover:to-gray-600'
                                    } disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center space-y-1`}
                                  >
                                    {isPurchasing ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                        <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-2">
                                          <CreditCard className="h-4 w-4" />
                                          <span className="font-bold">Pay with Card</span>
                                        </div>
                                        <span className="text-xs opacity-90">{formatPrice(pkg.price)}/month • Full API Access • Cancel Anytime</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => handlePurchaseCredits(pkg.id, 'crypto')}
                                    disabled={isPurchasing}
                                    className="w-full py-3 px-4 rounded-lg font-medium transition-colors bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                  >
                                    {isPurchasing ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                        <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Wallet className="h-4 w-4" />
                                        <span>Pay with Crypto</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Pay-As-You-Go Section */}
            <div>
              <h3 className="text-lg font-medium text-cyan-300 mb-4">{t('dashboard.plans_display.pay_as_you_go.title')}</h3>
              <p className="text-sm text-gray-400 mb-4">
                {t('dashboard.plans_display.pay_as_you_go.subtitle')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {creditPackages
                  .filter(pkg => !pkg.isMonthly)
                  .filter(pkg => {
                    const isMonthlySubscriber = ['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user?.subscriptionTier) && user?.subscriptionStatus === 'ACTIVE';

                    if (pkg.allowedFor === 'MONTHLY_ONLY' && !isMonthlySubscriber) {
                      return false;
                    }
                    if (pkg.allowedFor === 'PAYASYOUGO_ONLY' && isMonthlySubscriber) {
                      return false;
                    }

                    return true;
                  })
                  .map((pkg) => {
                    const payAsYouGoFeatures = [
                      "Buy Credits Anytime",
                      "Payment Links & QR Codes",
                      "Basic Dashboard Analytics",
                      "Email Support",
                      "Credits Never Expire",
                      "Full API Access"
                    ];

                    return (
                      <div
                        key={pkg.id}
                        className={`relative bg-gray-700 border-2 rounded-lg p-6 flex flex-col transition-transform hover:scale-105 ${
                          pkg.popular ? 'border-cyan-500' : 'border-gray-600'
                        }`}
                      >
                        {pkg.popular && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <div className="bg-cyan-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              <span>{t('dashboard.plans_display.pay_as_you_go.most_popular')}</span>
                            </div>
                          </div>
                        )}

                        <div className="text-center flex-1 flex flex-col">
                          <h4 className="text-lg font-semibold text-cyan-300">{pkg.name}</h4>
                          <p className="text-sm text-gray-400 mt-1 mb-4">{pkg.description}</p>

                          <div className="mt-4">
                            {pkg.isCustom ? (
                              <>
                                <div className="mb-3">
                                  <label className="block text-sm font-medium text-gray-300 mb-1">
                                    {t('dashboard.plans_display.pay_as_you_go.number_of_credits')}
                                  </label>
                                  <input
                                    type="number"
                                    min={pkg.minCredits}
                                    max={pkg.maxCredits}
                                    value={customCredits}
                                    onChange={(e) => setCustomCredits(parseInt(e.target.value) || pkg.minCredits)}
                                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-600 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-center"
                                  />
                                  <p className="text-xs text-gray-400 mt-1">{t('dashboard.plans_display.pay_as_you_go.min_max').replace('{min}', pkg.minCredits).replace('{max}', pkg.maxCredits)}</p>
                                </div>
                                <span className="text-3xl font-bold text-cyan-300">{formatPrice((customCredits * pkg.pricePerCredit))}</span>
                                <p className="text-sm text-gray-400">{t('dashboard.plans_display.pay_as_you_go.for_credits').replace('{count}', customCredits)}</p>
                                <p className="text-xs text-cyan-400 font-semibold">{formatPrice(pkg.pricePerCredit)}{t('dashboard.plans_display.pay_as_you_go.per_credit')}</p>
                                <p className="text-xs text-gray-400">{t('dashboard.plans_display.pay_as_you_go.one_time_purchase')}</p>
                              </>
                            ) : (
                              <>
                                <span className="text-3xl font-bold text-cyan-300">{formatPrice(pkg.price)}</span>
                                <p className="text-sm text-gray-400">{pkg.credits} {t('dashboard.plans_display.header.credits').toLowerCase()}</p>
                                <p className="text-xs text-gray-400">{t('dashboard.plans_display.pay_as_you_go.one_time_purchase')}</p>
                              </>
                            )}
                          </div>

                          <div className="mb-4 text-left flex-1">
                            <ul className="space-y-2">
                              {payAsYouGoFeatures.map((feature, index) => (
                                <li key={index} className="flex items-start text-sm text-gray-300">
                                  {feature.includes('⚠️') ? (
                                    <AlertCircle className="h-4 w-4 text-orange-400 mr-2 mt-0.5 flex-shrink-0" />
                                  ) : (
                                    <Check className="h-4 w-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" />
                                  )}
                                  <span className={feature.includes('⚠️') ? 'text-orange-300' : ''}>
                                    {feature}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {pkg.allowsApiKey ? (
                            <div className="mb-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400">
                                {t('dashboard.plans_display.pay_as_you_go.full_api_access')}
                              </span>
                            </div>
                          ) : (
                            <div className="mb-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-900/30 text-orange-400">
                                {t('dashboard.plans_display.pay_as_you_go.no_api_access')}
                              </span>
                            </div>
                          )}

                          <div className="mt-6 space-y-3">
                            <button
                              onClick={() => handlePurchaseCredits(pkg.id, 'stripe')}
                              disabled={isPurchasing}
                              className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                                pkg.popular
                                  ? 'bg-cyan-600 text-white hover:bg-cyan-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2'
                                  : 'bg-gray-600 text-gray-200 hover:bg-gray-500 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2'
                              } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                            >
                              {isPurchasing ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                  <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                </>
                              ) : (
                                <>
                                  <CreditCard className="h-4 w-4" />
                                  <span>{t('dashboard.plans_display.pay_as_you_go.pay_with_card')}</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handlePurchaseCredits(pkg.id, 'crypto')}
                              disabled={isPurchasing}
                              className="w-full py-3 px-4 rounded-lg font-medium transition-colors bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                              {isPurchasing ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                                  <span>{t('dashboard.plans_display.monthly_plans.processing')}</span>
                                </>
                              ) : (
                                <>
                                  <Wallet className="h-4 w-4" />
                                  <span>{t('dashboard.plans_display.pay_as_you_go.pay_with_crypto')}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">{t('dashboard.plans_display.payment_methods.title')}</h3>
              <div className="text-sm text-blue-700 mt-1 space-y-1">
                <p>{t('dashboard.plans_display.payment_methods.card_description')}</p>
                <p>{t('dashboard.plans_display.payment_methods.crypto_description')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Crypto Payment Modal */}
        {showPaymentDialog && paymentData && (
          <CryptoPaymentModal
            payment={paymentData}
            onClose={() => {
              setShowPaymentDialog(false);
              setPaymentData(null);
            }}
            onSuccess={async () => {
              setShowPaymentDialog(false);
              setPaymentData(null);
              toast.success('🎉 Payment completed! Credits have been added to your account.');
              // Refresh user data to show updated credits
              try {
                const response = await authAPI.getProfile();
                if (response.data.success) {
                  updateUser(response.data.data);
                }
              } catch (error) {
                console.error('Failed to refresh user data:', error);
              }
            }}
            onError={(error) => {
              toast.error(`Payment failed: ${error}`);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Crypto Payment Modal Component with Active Payment Monitoring
function CryptoPaymentModal({ payment, onClose, onSuccess, onError }) {
  const { t } = useLanguage();
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  useEffect(() => {
    let isMonitoring = true;

    // Start payment monitoring
    const monitorPayment = async () => {
      if (!isMonitoring || paymentStatus !== 'pending') return;

      try {
        const response = await paymentsAPI.getPayment(payment.payment.id);

        if (response.data.success && isMonitoring) {
          const status = response.data.data.payment.status;
          if (status === 'COMPLETED') {
            setPaymentStatus('completed');
            // Give user time to see the success message
            setTimeout(() => {
              if (isMonitoring) {
                onSuccess();
              }
            }, 2000);
          } else if (status === 'FAILED') {
            setPaymentStatus('failed');
            onError('Payment verification failed');
          }
        }
      } catch (error) {
        console.error('Payment monitoring error:', error);
      }
    };

    // Initial check
    monitorPayment();

    // Monitor every 5 seconds
    const interval = setInterval(monitorPayment, 5000);

    // Countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (isMonitoring) {
            setPaymentStatus('expired');
            onError('Payment expired');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      isMonitoring = false;
      clearInterval(interval);
      clearInterval(timer);
    };
  }, [payment.payment.id, paymentStatus, onSuccess, onError]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate USD value (approximate)
  const getUsdValue = () => {
    // This is a rough approximation - you should use real-time pricing
    const cryptoPrices = {
      'SOL': 100,    // $100 per SOL
      'BTC': 50000,  // $50,000 per BTC
      'ETH': 3000,   // $3,000 per ETH
      'USDC': 1,     // $1 per USDC
      'USDT': 1      // $1 per USDT
    };
    const price = cryptoPrices[payment.payment.currency] || 1;
    return (payment.payment.amount * price).toFixed(2);
  };

  const getNetworkName = () => {
    const networks = {
      'SOL': 'Solana Network',
      'BTC': 'Bitcoin Network',
      'ETH': 'Ethereum Network',
      'USDC': 'Solana Network',
      'USDT': 'Ethereum Network'
    };
    return networks[payment.payment.currency] || payment.payment.network;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-[#0f1b3f] to-[#1a2850] rounded-3xl max-w-md w-full shadow-2xl border border-blue-900/50 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center text-white/70 hover:text-white z-10"
        >
          ×
        </button>

        {/* Payment Content */}
        <div className="p-8">
          {paymentStatus === 'pending' && (
            <>
              {/* Logo */}
              <div className="flex justify-center mb-6">
                <img src={paylogo} alt="AURAS Pay" className="h-16 w-auto" />
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-white text-center mb-6">
                {t('dashboard.plans_display.crypto_modal.complete_payment')}
              </h3>

              {/* Network Icons */}
              <div className="flex justify-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
                  <span className="text-2xl">≡</span>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-500/20 border border-orange-400/30 flex items-center justify-center">
                  <span className="text-2xl">₿</span>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                  <span className="text-2xl">Ξ</span>
                </div>
              </div>

              {/* Amount */}
              <div className="text-center mb-2">
                <p className="text-gray-400 text-sm mb-1">{t('dashboard.plans_display.crypto_modal.amount')}</p>
                <div className="text-4xl font-bold text-white mb-1">
                  {payment.payment.amount} {payment.payment.currency}
                </div>
                <p className="text-gray-400 text-sm">{getUsdValue()} USD</p>
              </div>

              {/* Network Info */}
              <div className="text-center mb-4">
                <p className="text-gray-400 text-sm">{t('dashboard.plans_display.crypto_modal.network')} {getNetworkName()} ®</p>
              </div>

              {/* Expiry Timer */}
              <div className="text-center mb-6">
                <p className="text-amber-500 font-medium">
                  {t('dashboard.plans_display.crypto_modal.expires_in')} {formatTime(timeLeft)}
                </p>
              </div>

              {/* QR Code */}
              <div className="flex justify-center mb-6">
                <div className="bg-white p-4 rounded-2xl">
                  <img
                    src={payment.payment.qrCode}
                    alt="Payment QR Code"
                    className="w-48 h-48"
                  />
                </div>
              </div>

              {/* Open Wallet Button */}
              <button
                onClick={() => window.open(payment.payment.solana_pay_url, '_blank')}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white py-4 px-6 rounded-xl font-medium transition-all shadow-lg"
              >
                {t('dashboard.plans_display.crypto_modal.open_wallet')}
              </button>

              {/* Status */}
              <div className="mt-6 text-center">
                <p className="text-gray-400 text-sm">{t('dashboard.plans_display.crypto_modal.generating_payment')}</p>
              </div>

              {/* Footer */}
              <div className="mt-6 text-center">
                <p className="text-gray-500 text-xs">{t('dashboard.plans_display.crypto_modal.powered_by')}</p>
              </div>
            </>
          )}

          {paymentStatus === 'completed' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-500/20 border-2 border-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="h-10 w-10 text-green-400" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">{t('dashboard.plans_display.crypto_modal.payment_successful')}</h4>
              <p className="text-gray-300 mb-6">
                {t('dashboard.plans_display.crypto_modal.credits_added').replace('{count}', payment.package.credits)}
              </p>
              <div className="text-center">
                <p className="text-gray-500 text-xs">{t('dashboard.plans_display.crypto_modal.powered_by')}</p>
              </div>
            </div>
          )}

          {paymentStatus === 'failed' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-red-500/20 border-2 border-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="h-10 w-10 text-red-400" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">{t('dashboard.plans_display.crypto_modal.payment_failed')}</h4>
              <p className="text-gray-300 mb-6">
                {t('dashboard.plans_display.crypto_modal.payment_failed_message')}
              </p>
              <button
                onClick={onClose}
                className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl transition-colors"
              >
                {t('dashboard.plans_display.crypto_modal.close')}
              </button>
              <div className="mt-6 text-center">
                <p className="text-gray-500 text-xs">{t('dashboard.plans_display.crypto_modal.powered_by')}</p>
              </div>
            </div>
          )}

          {paymentStatus === 'expired' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-amber-500/20 border-2 border-amber-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="h-10 w-10 text-amber-400" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">{t('dashboard.plans_display.crypto_modal.payment_expired')}</h4>
              <p className="text-gray-300 mb-6">
                {t('dashboard.plans_display.crypto_modal.payment_expired_message')}
              </p>
              <button
                onClick={onClose}
                className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl transition-colors"
              >
                {t('dashboard.plans_display.crypto_modal.close')}
              </button>
              <div className="mt-6 text-center">
                <p className="text-gray-500 text-xs">{t('dashboard.plans_display.crypto_modal.powered_by')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
