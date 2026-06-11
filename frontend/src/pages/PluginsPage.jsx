import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import {
  Package,
  Download,
  ExternalLink,
  CheckCircle,
  Code,
  Zap,
  Shield,
  ArrowRight,
  Store
} from 'lucide-react';

export default function PluginsPage() {
  const { t } = useLanguage();
  const plugins = [
    {
      name: t('dashboard.plugins_page.plugins.0.name'),
      description: t('dashboard.plugins_page.plugins.0.description'),
      icon: Store,
      status: t('dashboard.plugins_page.plugins.0.status'),
      downloadUrl: 'https://wordpress.org/plugins/auras-pay-for-woocommerce/',
      docsUrl: 'https://wordpress.org/plugins/auras-pay-for-woocommerce/',
      features: [
        t('dashboard.plugins_page.plugins.0.features.0'),
        t('dashboard.plugins_page.plugins.0.features.1'),
        t('dashboard.plugins_page.plugins.0.features.2'),
        t('dashboard.plugins_page.plugins.0.features.3')
      ]
    },
    {
      name: t('dashboard.plugins_page.plugins.1.name'),
      description: t('dashboard.plugins_page.plugins.1.description'),
      icon: Store,
      status: t('dashboard.plugins_page.plugins.1.status'),
      downloadUrl: 'https://wordpress.org/plugins/auras-pay/',
      docsUrl: 'https://wordpress.org/plugins/auras-pay/',
      features: [
        t('dashboard.plugins_page.plugins.1.features.0'),
        t('dashboard.plugins_page.plugins.1.features.1'),
        t('dashboard.plugins_page.plugins.1.features.2'),
        t('dashboard.plugins_page.plugins.1.features.3')
      ]
    },
    {
      name: t('dashboard.plugins_page.plugins.2.name'),
      description: t('dashboard.plugins_page.plugins.2.description'),
      icon: Package,
      status: t('dashboard.plugins_page.plugins.2.status'),
      features: [
        t('dashboard.plugins_page.plugins.2.features.0'),
        t('dashboard.plugins_page.plugins.2.features.1'),
        t('dashboard.plugins_page.plugins.2.features.2'),
        t('dashboard.plugins_page.plugins.2.features.3')
      ]
    }
  ];

  const benefits = [
    {
      icon: Zap,
      title: t('dashboard.plugins_page.benefits.0.title'),
      description: t('dashboard.plugins_page.benefits.0.description')
    },
    {
      icon: Shield,
      title: t('dashboard.plugins_page.benefits.1.title'),
      description: t('dashboard.plugins_page.benefits.1.description')
    },
    {
      icon: Code,
      title: t('dashboard.plugins_page.benefits.2.title'),
      description: t('dashboard.plugins_page.benefits.2.description')
    }
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold dark:text-white light:text-gray-900">
            {t('dashboard.plugins_page.title')}
          </h1>
          <p className="mt-2 text-lg dark:text-gray-400 light:text-gray-600">
            {t('dashboard.plugins_page.subtitle')}
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="p-6 rounded-xl dark:bg-gray-800 dark:border-gray-700 light:bg-white light:border-gray-200 border"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <benefit.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold dark:text-white light:text-gray-900">
                  {benefit.title}
                </h3>
              </div>
              <p className="text-sm dark:text-gray-400 light:text-gray-600">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>

        {/* Plugins List */}
        <div className="space-y-6">
          {plugins.map((plugin, index) => {
            const Icon = plugin.icon;
            return (
              <div
                key={index}
                className="rounded-xl dark:bg-gray-800 dark:border-gray-700 light:bg-white light:border-gray-200 border overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold dark:text-white light:text-gray-900">
                            {plugin.name}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              plugin.status === 'Available'
                                ? 'bg-green-500/20 text-green-400 dark:bg-green-500/20 dark:text-green-400 light:bg-green-100 light:text-green-700'
                                : 'bg-yellow-500/20 text-yellow-400 dark:bg-yellow-500/20 dark:text-yellow-400 light:bg-yellow-100 light:text-yellow-700'
                            }`}
                          >
                            {plugin.status}
                          </span>
                        </div>
                        <p className="dark:text-gray-400 light:text-gray-600 mb-4">
                          {plugin.description}
                        </p>

                        {/* Features */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                          {plugin.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                              <span className="text-sm dark:text-gray-300 light:text-gray-700">
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Action Buttons */}
                        {(plugin.status === 'Available' || plugin.status === t('dashboard.plugins_page.plugins.0.status')) && (
                          <div className="flex flex-wrap gap-3">
                            <a
                              href={plugin.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/20"
                            >
                              <Download className="h-4 w-4" />
                              <span>{t('dashboard.plugins_page.plugins.0.actions.download') || 'Download'}</span>
                              <ArrowRight className="h-4 w-4" />
                            </a>
                            <a
                              href={plugin.docsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 light:bg-gray-100 light:text-gray-900 light:hover:bg-gray-200 rounded-lg transition-all"
                            >
                              <ExternalLink className="h-4 w-4" />
                              <span>{t('dashboard.plugins_page.plugins.0.actions.documentation') || 'Documentation'}</span>
                            </a>
                          </div>
                        )}
                        {plugin.status !== t('dashboard.plugins_page.plugins.0.status') && (
                          <div className="inline-flex items-center gap-2 px-4 py-2 dark:bg-gray-700 dark:text-gray-400 light:bg-gray-100 light:text-gray-600 rounded-lg">
                            <span>{t('dashboard.plugins_page.coming_soon_label') || 'Coming Soon - Stay Tuned!'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Integration CTA */}
        <div className="rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            {t('dashboard.plugins_page.custom_integration.title') || 'Need a Custom Integration?'}
          </h2>
          <p className="text-white/90 mb-6 max-w-2xl mx-auto">
            {t('dashboard.plugins_page.custom_integration.description') || 'Can\'t find a plugin for your platform? Our API documentation has everything you need to build custom integrations.'}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a
              href="/api-docs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg"
            >
              <Code className="h-5 w-5" />
              <span>{t('dashboard.plugins_page.custom_integration.actions.view_api_docs') || 'View API Docs'}</span>
              <ArrowRight className="h-5 w-5" />
            </a>
            <a
              href="/help"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/20 transition-all border border-white/20"
            >
              <span>{t('dashboard.plugins_page.custom_integration.actions.contact_support') || 'Contact Support'}</span>
            </a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
