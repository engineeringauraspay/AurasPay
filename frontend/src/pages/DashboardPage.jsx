import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { paymentsAPI, authAPI } from '../services/api';
import Layout from '../components/Layout';
import {
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle,
  Plus,
  ArrowRight,
  Eye,
  DollarSign,
  Activity,
  AlertTriangle,
  BarChart3,
  Package
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [stats, setStats] = useState({
    totalPayments: 0,
    completedPayments: 0,
    pendingPayments: 0,
    totalAmount: 0
  });
  const [recentPayments, setRecentPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const statusColors = {
    PENDING: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    COMPLETED: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    EXPIRED: 'bg-slate-500/10 text-slate-400 border border-slate-500/20',
    FAILED: 'bg-red-500/10 text-red-400 border border-red-500/20'
  };

  // Auto-refresh user data when coming from payment
  useEffect(() => {
    const refreshUserData = async () => {
      if (location.state?.shouldRefresh || location.state?.fromPayment) {
        console.log('🔄 Refreshing user data after payment...');

        // Wait a bit to ensure webhook has processed
        await new Promise(resolve => setTimeout(resolve, 2000));

        try {
          const response = await authAPI.getProfile();
          const userData = response.data.data || response.data.user;
          updateUser(userData);

          console.log('✅ User data refreshed:', {
            tier: userData.subscriptionTier,
            status: userData.subscriptionStatus
          });
        } catch (error) {
          console.error('Error refreshing user data:', error);
        }

        // Clear the state so it doesn't refresh again on subsequent visits
        window.history.replaceState({}, document.title);
      }
    };

    refreshUserData();
  }, [location.state, updateUser]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch recent payments
      const paymentsResponse = await paymentsAPI.getPayments({ limit: 5 });
      const payments = paymentsResponse.data.data.payments;
      setRecentPayments(payments);

      // Calculate stats from payments
      const totalPayments = payments.length;
      const completedPayments = payments.filter(p => p.status === 'COMPLETED').length;
      const pendingPayments = payments.filter(p => p.status === 'PENDING').length;
      const totalAmount = payments
        .filter(p => p.status === 'COMPLETED')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0);

      setStats({
        totalPayments,
        completedPayments,
        pendingPayments,
        totalAmount
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const StatCard = ({ title, value, icon: Icon, trend, description }) => (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-800 rounded-md">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="text-2xl font-semibold text-white mt-1">{value}</p>
          </div>
        </div>
        {trend && (
          <div className="text-right">
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">{t('dashboard.dashboard_page.title')}</h1>
            <p className="text-gray-400 mt-1">{t('dashboard.dashboard_page.welcome_message').replace('{user}', user?.email?.split('@')[0] || 'User')}</p>
          </div>
          <Link
            to="/create-payment"
            className="px-4 sm:px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap text-white"
            style={{ backgroundColor: '#12038F' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1a05b8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#12038F'}
          >
            <Plus className="h-4 w-4" />
            <span>{t('dashboard.dashboard_page.buttons.create_payment')}</span>
          </Link>
        </div>

        {/* Wallet Setup Alert */}
        {!user?.walletAddress && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-amber-400">{t('dashboard.dashboard_page.alerts.wallet_setup.title')}</h3>
                <p className="text-sm text-amber-300/80 mt-1">
                  {t('dashboard.dashboard_page.alerts.wallet_setup.message')}
                </p>
                  <Link
                    to="/settings?tab=wallet"
                  className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300 mt-2"
                  >
                    {t('dashboard.dashboard_page.alerts.wallet_setup.action')}
                  <ArrowRight className="h-3 w-3" />
                  </Link>
              </div>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title={t('dashboard.dashboard_page.statistics.total_payments.title')}
            value={stats.totalPayments}
            icon={BarChart3}
            description={t('dashboard.dashboard_page.statistics.total_payments.description')}
          />
          <StatCard
            title={t('dashboard.dashboard_page.statistics.completed.title')}
            value={stats.completedPayments}
            icon={CheckCircle}
            description={t('dashboard.dashboard_page.statistics.completed.description')}
          />
          <StatCard
            title={t('dashboard.dashboard_page.statistics.pending.title')}
            value={stats.pendingPayments}
            icon={Clock}
            description={t('dashboard.dashboard_page.statistics.pending.description')}
          />
          <StatCard
            title={t('dashboard.dashboard_page.statistics.total_received.title')}
            value={`${stats.totalAmount.toFixed(3)} SOL`}
            icon={DollarSign}
            description={t('dashboard.dashboard_page.statistics.total_received.description')}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Payments */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 border border-gray-800 rounded-lg">
              <div className="px-6 py-4 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-white">{t('dashboard.dashboard_page.recent_payments.title')}</h3>
                  <Link
                    to="/payments"
                    className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <span>{t('dashboard.dashboard_page.recent_payments.view_all')}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div className="divide-y divide-gray-800">
                {isLoading ? (
                  <div className="px-6 py-12 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mx-auto"></div>
                    <p className="text-gray-400 mt-2 text-sm">{t('dashboard.dashboard_page.recent_payments.loading')}</p>
                  </div>
                ) : recentPayments.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <Eye className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">{t('dashboard.dashboard_page.recent_payments.no_payments')}</p>
                    <Link
                      to="/create-payment"
                      className="inline-flex items-center gap-2 text-sm text-white bg-gray-800 px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      {t('dashboard.dashboard_page.recent_payments.create_first')}
                    </Link>
                  </div>
                ) : (
                  recentPayments.map((payment) => (
                    <div key={payment.id} className="px-4 sm:px-6 py-4 hover:bg-gray-800/50 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{payment.label}</p>
                          <p className="text-xs text-gray-500 mt-1 truncate">{payment.message || t('dashboard.dashboard_page.recent_payments.no_description')}</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                          <div className="text-left sm:text-right">
                            <p className="text-sm font-medium text-white whitespace-nowrap">
                              {payment.amount} {payment.currency}
                            </p>
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatDate(payment.createdAt)}</p>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[payment.status]} whitespace-nowrap`}>
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4">{t('dashboard.dashboard_page.quick_actions.title')}</h3>
              <div className="space-y-3">
                <Link
                  to="/create-payment"
                  className="flex items-center justify-between p-3 border border-gray-800 rounded-md hover:border-gray-700 hover:bg-gray-800/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Plus className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-white">{t('dashboard.dashboard_page.quick_actions.create_payment')}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-gray-400" />
                </Link>

                <Link
                  to="/payments"
                  className="flex items-center justify-between p-3 border border-gray-800 rounded-md hover:border-gray-700 hover:bg-gray-800/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-white">{t('dashboard.dashboard_page.quick_actions.view_payments')}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-gray-400" />
                </Link>

                <Link
                  to="/settings"
                  className="flex items-center justify-between p-3 border border-gray-800 rounded-md hover:border-gray-700 hover:bg-gray-800/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-white">{t('dashboard.dashboard_page.quick_actions.settings')}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-gray-400" />
                </Link>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-3">{t('dashboard.dashboard_page.tips.title')}</h3>
              <div className="space-y-3 text-sm text-gray-400">
                <p>{t('dashboard.dashboard_page.tips.items.0')}</p>
                <p>{t('dashboard.dashboard_page.tips.items.1')}</p>
                <p>{t('dashboard.dashboard_page.tips.items.2')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
} 