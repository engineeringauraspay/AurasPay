import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Home,
  CreditCard,
  Plus,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  Book,
  HelpCircle,
  Sun,
  Moon,
  Smartphone,
  Package,
  Puzzle,
  Languages,
} from 'lucide-react';
import paylogo from '../assets/paylogo.png';

const navigationConfig = [
  { key: 'dashboard.navigation.menu_items.0', href: '/dashboard', icon: Home },
  { key: 'dashboard.navigation.menu_items.1', href: '/payments', icon: CreditCard },
  { key: 'dashboard.navigation.menu_items.2', href: '/create-payment', icon: Plus },
  { key: 'dashboard.navigation.menu_items.4', href: '/pos', icon: Smartphone },
  { key: 'dashboard.navigation.menu_items.5', href: '/plugins', icon: Puzzle },
  { key: 'dashboard.navigation.menu_items.6', href: '/help', icon: HelpCircle },
  { key: 'dashboard.navigation.menu_items.7', href: '/api-docs', icon: Book },
  { key: 'dashboard.navigation.menu_items.8', href: '/settings', icon: Settings },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen dark:bg-gradient-dark light:bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? '' : 'hidden'} ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />

        <div className={`relative flex-1 flex flex-col max-w-xs w-full dark:bg-gray-900 dark:border-gray-800 light:bg-white light:border-gray-200 ${language === 'ar' ? 'border-l' : 'border-r'}`}>
          <div className={`absolute top-0 pt-2 ${language === 'ar' ? 'left-0 -ml-12' : 'right-0 -mr-12'}`}>
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary bg-gray-800 hover:bg-gray-700 transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex justify-center px-4 mb-8">
              <img
                src={paylogo}
                alt="AURAS Pay"
                className="h-32 w-auto"
              />
            </div>
            <nav className="px-3 space-y-2">
              {navigationConfig.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    to={item.href}
                    className={`group flex items-center px-4 py-3 text-base font-medium rounded-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-accent/20'
                        : 'dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white light:text-gray-700 light:hover:bg-gray-100 light:hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className={language === 'ar' ? 'ml-4 h-6 w-6' : 'mr-4 h-6 w-6'} />
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex-shrink-0 border-t border-gray-800 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {user?.email?.[0]?.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className={`flex-1 min-w-0 overflow-hidden ${language === 'ar' ? 'mr-3' : 'ml-3'}`}>
                <p className="text-base font-medium dark:text-white light:text-gray-900 truncate">{user?.email}</p>
                <p className="text-sm dark:text-gray-400 light:text-gray-600 truncate">{user?.subscriptionTier || 'Free'}</p>
              </div>
              <div className={`flex items-center gap-1 flex-shrink-0 ${language === 'ar' ? 'mr-2' : 'ml-2'}`}>
                <button
                  onClick={toggleLanguage}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={language === 'en' ? 'العربية' : 'English'}
                >
                  <Languages className="h-5 w-5" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={t('dashboard.navigation.user_info.toggle_theme')}
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={t('dashboard.navigation.user_info.logout')}
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className={`hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 ${language === 'ar' ? 'md:right-0' : 'md:left-0'}`}>
        <div className={`flex-1 flex flex-col min-h-0 dark:bg-gray-900 dark:border-gray-800 light:bg-white light:border-gray-200 ${language === 'ar' ? 'border-l' : 'border-r'}`}>
          <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
            <div className="flex justify-center flex-shrink-0 px-4 mb-8">
              <img
                src={paylogo}
                alt="AURAS Pay"
                className="h-32 w-auto"
              />
            </div>
            <nav className="flex-1 px-3 space-y-2">
              {navigationConfig.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    to={item.href}
                    className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-lg shadow-accent-primary/20'
                        : 'dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white light:text-gray-700 light:hover:bg-gray-100 light:hover:text-gray-900'
                    }`}
                  >
                    <Icon className={language === 'ar' ? 'ml-3 h-5 w-5' : 'mr-3 h-5 w-5'} />
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex-shrink-0 border-t border-gray-800 p-4">
            <div className="flex items-center w-full">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {user?.email?.[0]?.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className={`flex-1 min-w-0 overflow-hidden ${language === 'ar' ? 'mr-3' : 'ml-3'}`}>
                <p className="text-sm font-medium dark:text-white light:text-gray-900 truncate">{user?.email}</p>
                <div className="flex items-center mt-1 gap-1">
                  <Sparkles className="h-3 w-3 text-accent-primary flex-shrink-0" />
                  <p className="text-xs dark:text-gray-400 light:text-gray-600 truncate">{user?.subscriptionTier || 'Free'}</p>
                </div>
              </div>
              <div className={`flex items-center gap-1 flex-shrink-0 ${language === 'ar' ? 'mr-2' : 'ml-2'}`}>
                <button
                  onClick={toggleLanguage}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={language === 'en' ? 'العربية' : 'English'}
                >
                  <Languages className="h-5 w-5" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={t('dashboard.navigation.user_info.toggle_theme')}
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 light:text-gray-600 light:hover:text-gray-900 light:hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all duration-300"
                  title={t('dashboard.navigation.user_info.logout')}
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={`flex flex-col flex-1 ${language === 'ar' ? 'md:pr-64' : 'md:pl-64'}`}>
        <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 dark:bg-gradient-dark light:bg-white backdrop-blur-md">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
        
        <main className="flex-1">
          <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
