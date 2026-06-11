import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import {
  Smartphone,
  CreditCard,
  Zap,
  Shield,
  TrendingUp,
  Users,
  CheckCircle,
  ExternalLink,
  Sparkles,
  QrCode,
  Wallet,
  Globe
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function POSPage() {
  const { t } = useLanguage();
  const features = [
    {
      icon: CreditCard,
      title: t('dashboard.pos_page.features.0.title'),
      description: t('dashboard.pos_page.features.0.description'),
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Zap,
      title: t('dashboard.pos_page.features.1.title'),
      description: t('dashboard.pos_page.features.1.description'),
      color: 'from-cyan-500 to-blue-500'
    },
    {
      icon: Shield,
      title: t('dashboard.pos_page.features.2.title'),
      description: t('dashboard.pos_page.features.2.description'),
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: QrCode,
      title: t('dashboard.pos_page.features.3.title'),
      description: t('dashboard.pos_page.features.3.description'),
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: TrendingUp,
      title: t('dashboard.pos_page.features.4.title'),
      description: t('dashboard.pos_page.features.4.description'),
      color: 'from-indigo-500 to-purple-500'
    },
    {
      icon: Wallet,
      title: t('dashboard.pos_page.features.5.title'),
      description: t('dashboard.pos_page.features.5.description'),
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const benefits = [
    t('dashboard.pos_page.benefits.0') || 'Zero chargebacks with blockchain transactions',
    t('dashboard.pos_page.benefits.1') || 'Instant settlement to your wallet',
    t('dashboard.pos_page.benefits.2') || 'Global reach with cryptocurrency',
    t('dashboard.pos_page.benefits.3') || 'Simple integration with your business'
  ];

  return (
    <Layout>
      <div className="space-y-12 pb-12">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-500/10 border border-purple-500/20 rounded-2xl p-8 sm:p-12">
          <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]"></div>

          <div className="relative grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full">
                <Sparkles className="h-4 w-4 text-purple-400" />
                <span className="text-sm font-medium text-purple-300">{t('dashboard.pos_page.badge')}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
                {t('dashboard.pos_page.title')}
              </h1>

              <p className="text-lg text-gray-300 leading-relaxed">
                {t('dashboard.pos_page.subtitle')}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 items-start">
                <a
                  href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-80 transition-opacity"
                >
                  <img
                    src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                    alt="Get it on Google Play"
                    className="h-16 sm:h-20"
                  />
                </a>

                <Link
                  to="/create-payment"
                  className="inline-flex items-center justify-center gap-2 bg-gray-800 text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-700 transition-all border border-gray-700"
                >
                  <span>{t('dashboard.pos_page.try_web')}</span>
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl blur-3xl opacity-20 animate-pulse"></div>
              <div className="relative bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-3xl p-4 shadow-2xl">
                <img
                  src="https://iili.io/fzB8pn9.jpg"
                  alt="Auras Pay POS App"
                  className="w-full h-auto rounded-2xl shadow-2xl"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-full h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center"><div class="text-center"><Smartphone class="h-24 w-24 text-purple-400 mx-auto mb-4"/><p class="text-gray-400">Auras Pay POS</p></div></div>';
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {t('dashboard.pos_page.features_title')}
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              {t('dashboard.pos_page.features_subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-10 mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 sm:p-12">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                {t('dashboard.pos_page.benefits_title')}
              </h2>
              <p className="text-gray-300 text-lg mb-8 leading-relaxed">
                {t('dashboard.pos_page.benefits_description')}
              </p>

              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                    </div>
                    <p className="text-gray-300">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-2xl p-8 sm:p-12 text-center">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <div className="relative">
            <Globe className="h-12 w-12 text-white/80 mx-auto mb-4" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {t('dashboard.pos_page.final_cta.title')}
            </h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              {t('dashboard.pos_page.final_cta.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
              >
                <img
                  src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                  alt="Get it on Google Play"
                  className="h-16 sm:h-20"
                />
              </a>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20"
              >
                <span>{t('dashboard.pos_page.final_cta.back_to_dashboard')}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
