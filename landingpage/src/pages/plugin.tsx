import Head from "next/head";
import Section from "@/common/components/containers/Section";
import AppLayout from "@/common/layouts/AppLayout";
import PageHeader from "@/common/modules/PageHeader";
import GradientBackground from "@/common/components/backgrounds/GradientBackground";

export default function PluginPage() {
  return (
    <>
      {/* Meta Tags */}
      <Head>
        <title>Plugins - AURAS Pay</title>
        <meta
          name="description"
          content="Integrate AURAS Pay with your e-commerce platform. Accept crypto payments on WooCommerce and Shopify with our easy-to-use plugins."
        />
        <meta name="keywords" content="WooCommerce crypto plugin, Shopify crypto payments, e-commerce crypto integration, WordPress crypto payments, online store cryptocurrency, WooCommerce payment gateway, crypto checkout plugin, e-commerce blockchain payments, WooCommerce bitcoin, Shopify crypto gateway, payment plugin, crypto e-commerce, WooCommerce Solana payments" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <AppLayout>
        {/* Page Header */}
        <PageHeader
          center
          kicker="Seamlessly integrate crypto payments into your online store"
          title="E-Commerce Plugins"
          description="Accept cryptocurrency payments on your WooCommerce or Shopify store with AURAS Pay. Fast, secure, and easy to set up."
        />

        {/* Plugins Section */}
        <Section background="lighter" className="px-4">
          <GradientBackground position="top-left" />
          <GradientBackground position="bottom-right" />

          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">

              {/* WooCommerce Plugin */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col items-center text-center">
                  {/* WooCommerce Logo */}
                  <div className="mb-6 flex items-center justify-center w-32 h-32">
                    <img
                      src="https://ps.w.org/woocommerce/assets/icon-256x256.png"
                      alt="WooCommerce"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 dark:text-white text-slate-900">
                    AURAS Pay for WooCommerce
                  </h3>

                  <p className="text-slate-600 dark:text-slate-300 mb-6">
                    Accept crypto payments on your WordPress WooCommerce store. Easy installation, secure transactions, and seamless integration with your existing checkout.
                  </p>

                  <div className="flex flex-col gap-3 w-full">
                    <a
                      href="https://wordpress.org/plugins/auras-pay-for-woocommerce/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Plugin
                    </a>

                    <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Free
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* WordPress Plugin */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col items-center text-center">
                  {/* WordPress Logo */}
                  <div className="mb-6 flex items-center justify-center w-32 h-32">
                    <img
                      src="https://s.w.org/style/images/about/WordPress-logotype-wmark.png"
                      alt="WordPress"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 dark:text-white text-slate-900">
                    AURAS Pay for WordPress
                  </h3>

                  <p className="text-slate-600 dark:text-slate-300 mb-6">
                    Accept crypto payments on your WordPress site. Simple shortcodes, secure transactions, and easy integration for any WordPress website.
                  </p>

                  <div className="flex flex-col gap-3 w-full">
                    <a
                      href="https://wordpress.org/plugins/auras-pay/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Plugin
                    </a>

                    <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Free
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shopify Plugin */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-200 dark:border-slate-700 relative overflow-hidden">
                {/* Coming Soon Badge */}
                <div className="absolute top-4 right-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg">
                    Coming Soon
                  </span>
                </div>

                <div className="flex flex-col items-center text-center opacity-75">
                  {/* Shopify Logo */}
                  <div className="mb-6 flex items-center justify-center w-32 h-32">
                    <img
                      src="https://cdn.shopify.com/shopifycloud/brochure/assets/brand-assets/shopify-logo-primary-logo-456baa801ee66a0a435671082365958316831c9960c480451dd0330bcdae304f.svg"
                      alt="Shopify"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 dark:text-white text-slate-900">
                    Shopify Plugin
                  </h3>

                  <p className="text-slate-600 dark:text-slate-300 mb-6">
                    Bring crypto payments to your Shopify store. We're working hard to deliver a seamless integration for the Shopify platform.
                  </p>

                  <div className="flex flex-col gap-3 w-full">
                    <button
                      disabled
                      className="inline-flex items-center justify-center px-6 py-3 bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-semibold rounded-lg cursor-not-allowed"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Coming Soon
                    </button>

                    <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span>Stay tuned for updates</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Additional Info Section */}
            <div className="mt-16 text-center">
              <h3 className="text-2xl font-bold mb-4 dark:text-white text-slate-900">
                Why Choose AURAS Pay Plugins?
              </h3>
              <div className="grid md:grid-cols-3 gap-6 mt-8">
                <div className="p-6">
                  <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold mb-2 dark:text-white text-slate-900">Lightning Fast</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Instant transaction confirmations on Solana blockchain
                  </p>
                </div>

                <div className="p-6">
                  <div className="w-12 h-12 mx-auto mb-4 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold mb-2 dark:text-white text-slate-900">Secure & Non-Custodial</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your funds go directly to your wallet, not ours
                  </p>
                </div>

                <div className="p-6">
                  <div className="w-12 h-12 mx-auto mb-4 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                  </div>
                  <h4 className="font-semibold mb-2 dark:text-white text-slate-900">Easy Integration</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Install in minutes with no technical knowledge required
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="relative z-10 mt-12 text-center p-8 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-bold mb-3 text-white">
                Need Help Getting Started?
              </h3>
              <p className="text-purple-100 mb-6 max-w-2xl mx-auto">
                Our team is ready to help you integrate crypto payments into your store. Get in touch for personalized support.
              </p>
              <a
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-3 bg-white text-purple-600 font-semibold rounded-lg shadow-md hover:shadow-lg hover:bg-purple-50 transition-all duration-300"
              >
                Contact Support
              </a>
            </div>
          </div>
        </Section>
      </AppLayout>
    </>
  );
}
