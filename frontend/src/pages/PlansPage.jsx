import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import PlansDisplay from '../components/PlansDisplay';
import { Zap, TrendingUp, Shield, Rocket } from 'lucide-react';

export default function PlansPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <Layout>
      <div className="min-h-screen bg-gray-900">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border-2 border-cyan-500/20 rounded-2xl p-8 sm:p-12 mb-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-4 rounded-2xl border border-cyan-500/30">
                <Zap className="h-12 w-12 text-cyan-400" />
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              {t('dashboard.plans_page.hero.title')}
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              {t('dashboard.plans_page.hero.subtitle')}
            </p>

            {/* Value Propositions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <div className="flex items-center justify-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-cyan-500/20">
                <TrendingUp className="h-5 w-5 text-cyan-400" />
                <span className="text-sm text-gray-300">{t('dashboard.plans_page.hero.value_props.scale')}</span>
              </div>
              <div className="flex items-center justify-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-blue-500/20">
                <Shield className="h-5 w-5 text-blue-400" />
                <span className="text-sm text-gray-300">{t('dashboard.plans_page.hero.value_props.secure')}</span>
              </div>
              <div className="flex items-center justify-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-purple-500/20">
                <Rocket className="h-5 w-5 text-purple-400" />
                <span className="text-sm text-gray-300">{t('dashboard.plans_page.hero.value_props.quick')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Current Plan Summary (if user has active subscription) */}
        {(user?.subscriptionStatus === 'ACTIVE' || user?.subscriptionStatus === 'TRIALING') && (
          <div className="mb-8 bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border-2 border-cyan-500/50 rounded-2xl p-6 shadow-xl shadow-cyan-500/10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-cyan-500/20 p-3 rounded-xl border border-cyan-500/30">
                  <Zap className="h-6 w-6 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-cyan-300">
                    {t('dashboard.plans_page.current_plan.title').replace('{tier}', user?.subscriptionTier?.charAt(0) + user?.subscriptionTier?.slice(1).toLowerCase())}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {user?.subscriptionStatus === 'TRIALING' ? t('dashboard.plans_page.current_plan.status_trialing') : t('dashboard.plans_page.current_plan.status_active')}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                <div className="text-center md:text-left">
                  <p className="text-xs text-gray-400">{t('dashboard.plans_page.current_plan.credits_used')}</p>
                  <p className="text-xl font-bold text-cyan-400">
                    {user?.transactionCredits || 0} / {user?.monthlyCredits || 0}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-xs text-gray-400">
                    {user?.subscriptionStatus === 'TRIALING' ? t('dashboard.plans_page.current_plan.trial_ends') : t('dashboard.plans_page.current_plan.renews_on')}
                  </p>
                  <p className="text-sm font-medium text-gray-200">
                    {user?.trialEndsAt
                      ? new Date(user.trialEndsAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : user?.currentPeriodEnd
                      ? new Date(user.currentPeriodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Plans Display Component */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl">
          <PlansDisplay
            showHeader={false}
            showCurrentPlanBadge={true}
            compactMode={false}
          />
        </div>

        {/* Feature Comparison Section */}
        <div className="mt-12 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700">
          <h2 className="text-2xl font-bold text-center text-cyan-300 mb-8">
            {t('dashboard.plans_page.features.title')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-4 rounded-xl border border-cyan-500/30 inline-block mb-4">
                <Shield className="h-8 w-8 text-cyan-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.features.items.0.title')}</h3>
              <p className="text-sm text-gray-400">
                {t('dashboard.plans_page.features.items.0.description')}
              </p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-4 rounded-xl border border-blue-500/30 inline-block mb-4">
                <Zap className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.features.items.1.title')}</h3>
              <p className="text-sm text-gray-400">
                {t('dashboard.plans_page.features.items.1.description')}
              </p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-4 rounded-xl border border-purple-500/30 inline-block mb-4">
                <TrendingUp className="h-8 w-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.features.items.2.title')}</h3>
              <p className="text-sm text-gray-400">
                {t('dashboard.plans_page.features.items.2.description')}
              </p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-pink-500/20 to-red-500/20 p-4 rounded-xl border border-pink-500/30 inline-block mb-4">
                <Rocket className="h-8 w-8 text-pink-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.features.items.3.title')}</h3>
              <p className="text-sm text-gray-400">
                {t('dashboard.plans_page.features.items.3.description')}
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 bg-gray-800 rounded-2xl p-8 border border-gray-700">
          <h2 className="text-2xl font-bold text-center text-cyan-300 mb-8">
            {t('dashboard.plans_page.faq.title')}
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.faq.items.0.question')}</h3>
              <p className="text-gray-400">
                {t('dashboard.plans_page.faq.items.0.answer')}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.faq.items.1.question')}</h3>
              <p className="text-gray-400">
                {t('dashboard.plans_page.faq.items.1.answer')}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.faq.items.2.question')}</h3>
              <p className="text-gray-400">
                {t('dashboard.plans_page.faq.items.2.answer')}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('dashboard.plans_page.faq.items.3.question')}</h3>
              <p className="text-gray-400">
                {t('dashboard.plans_page.faq.items.3.answer')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
