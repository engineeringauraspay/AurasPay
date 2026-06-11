import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const POSPage = () => {
  const features = [
    {
      icon: "💳",
      title: 'Accept Crypto Payments',
      description: 'Accept payments in SOL, USDC, and other popular cryptocurrencies with ease.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: "⚡",
      title: 'Lightning Fast',
      description: 'Process transactions in seconds with blockchain technology.',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      icon: "🛡️",
      title: 'Secure & Reliable',
      description: 'Bank-grade security with decentralized blockchain infrastructure.',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: "📱",
      title: 'QR Code Payments',
      description: 'Generate instant QR codes for quick and contactless payments.',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: "📊",
      title: 'Real-time Analytics',
      description: 'Track sales, revenue, and customer insights in real-time.',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      icon: "👛",
      title: 'Multi-Wallet Support',
      description: 'Compatible with all major Solana wallets and payment methods.',
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const benefits = [
    'Zero chargebacks with blockchain transactions',
    'Instant settlement to your wallet',
    'Global reach with cryptocurrency',
    'Simple integration with your business'
  ];

  return (
    <>
      <Head>
        <title>Auras Pay POS - Accept Crypto Payments Anywhere</title>
        <meta name="description" content="Transform your mobile device into a powerful point-of-sale system. Accept cryptocurrency payments with the speed and security of blockchain technology." />
      </Head>

      <AppLayout>
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-12 pb-12">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-500/10 border border-purple-500/20 rounded-2xl p-8 sm:p-12">
              <div className="absolute inset-0 bg-grid-white/5"></div>

              <div className="relative grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                {/* Left Content */}
                <div className="space-y-6">
                  <div className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full">
                    <span className="text-2xl">✨</span>
                    <span className="text-sm font-medium text-purple-300">Introducing Auras Pay POS</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                    Accept Crypto
                    <span className="block bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                      Payments Anywhere
                    </span>
                  </h1>

                  <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                    Transform your mobile device into a powerful point-of-sale system. Accept cryptocurrency payments with the speed and security of blockchain technology.
                  </p>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <a
                      href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02]"
                    >
                      <span className="text-xl">📥</span>
                      <span>Download on Play Store</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </a>

                    <a
                      href="/register"
                      className="inline-flex items-center justify-center space-x-2 bg-gray-800 text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-700 transition-all border border-gray-700"
                    >
                      <span>Try Web Version</span>
                      <span>🔗</span>
                    </a>
                  </div>
                </div>

                {/* Right Image */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl blur-3xl opacity-20"></div>
                  <div className="relative bg-gray-900/50 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-3xl p-4 shadow-2xl">
                    <img
                      src="https://iili.io/fzB8pn9.jpg"
                      alt="Auras Pay POS App"
                      className="w-full h-auto rounded-2xl shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div>
              <div className="text-center mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                  Powerful Features
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
                  Everything you need to accept crypto payments and grow your business
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-all hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1"
                  >
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-10 mb-4 group-hover:scale-110 transition-transform`}>
                      <span className="text-3xl">{feature.icon}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Benefits Section */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 sm:p-12">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                    Why Choose Auras Pay POS?
                  </h2>
                  <p className="text-gray-700 dark:text-gray-300 text-lg mb-8 leading-relaxed">
                    Join thousands of businesses already accepting crypto payments with confidence. Our POS system combines cutting-edge technology with user-friendly design.
                  </p>

                  <div className="space-y-4">
                    {benefits.map((benefit, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-1">
                          <span className="text-green-500 text-xl">✓</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300">{benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl blur-3xl opacity-20"></div>
                  <div className="relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-xl">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-2xl">🚀</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">Fast Setup</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Get started in minutes</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-2xl">💰</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">Low Fees</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Minimal transaction costs</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                          <span className="text-white text-2xl">🌍</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">Global Payments</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Accept from anywhere</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Final CTA */}
            <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-2xl p-8 sm:p-12 text-center">
              <div className="absolute inset-0 bg-grid-white/10"></div>
              <div className="relative">
                <span className="text-6xl mb-4 block">🌐</span>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                  Ready to Start Accepting Crypto?
                </h2>
                <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                  Download Auras Pay POS today and join the future of payments. Available now on Google Play Store.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <a
                    href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center space-x-3 bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02]"
                  >
                    <span className="text-xl">📥</span>
                    <span>Download Now</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </a>
                  <a
                    href="/register"
                    className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20"
                  >
                    <span>Get Started</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    </>
  );
};

export default POSPage;
