import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const ServiceDescription = () => {
  return (
    <>
      <Head>
        <title>Service Description - Auras Pay</title>
        <meta name="description" content="Service Description for Auras Pay - AURAS Technologies MENA FZCO" />
      </Head>

      <AppLayout>
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Service Description – Auras Pay
          </h1>

          <div className="text-sm text-gray-600 mb-8 space-y-1">
            <p><strong>Company:</strong> AURAS Technologies MENA FZCO</p>
            <p><strong>Service Name:</strong> Auras Pay</p>
            <p><strong>Jurisdiction:</strong> Dubai, United Arab Emirates</p>
            <p><strong>Service Type:</strong> Non-custodial Blockchain Payment Interface (DLT SaaS Tool)</p>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">1. Overview</h2>
              <p>
                Auras Pay is a non-custodial, blockchain-based payment interface offered as a Software-as-a-Service (SaaS) solution for merchants. The platform enables businesses to generate on-chain payment requests and accept direct cryptocurrency payments from customers without handling or processing any virtual or fiat assets.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">2. Key Functionalities</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Generation of Solana-compatible payment links</li>
                <li>Merchant dashboard with analytics and tracking tools</li>
                <li>API access for eCommerce or POS integration</li>
                <li>No-code front-end payment request interface</li>
                <li>Compatibility with major Web3 wallets</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">3. Flow of Funds</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>No funds—whether fiat or crypto—flow through or are handled by Auras Pay.</li>
                <li>The payment occurs directly between the customer and the merchant via on-chain peer-to-peer transaction.</li>
                <li>Auras Pay does not collect, hold, transfer, or settle any funds.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">4. Legal and Regulatory Position</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Auras Pay is a non-custodial tool built on Distributed Ledger Technology (DLT)</li>
                <li>The company does not operate as a Virtual Asset Service Provider (VASP)</li>
                <li>No license is required under current UAE financial regulations for this technical software offering</li>
                <li>KYC for merchants is performed through licensed third-party providers only</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">5. Commercial Model</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Merchants pay a fixed monthly subscription fee to use Auras Pay tools</li>
                <li>Subscription payments are made through off-chain methods (e.g., bank transfer or PSP)</li>
                <li>There is no per-transaction fee or commission on on-chain payments</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">6. Technical Infrastructure</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Built on the Solana blockchain</li>
                <li>Hosted via secure VPS servers (e.g., Hetzner EU)</li>
                <li>Integrated with third-party services such as Jupiter (for reference rates), DingConnect, and virtual card APIs (e.g., NymCard)</li>
                <li>Auras Pay does not retain private keys, seed phrases, or wallet access</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">7. Security Measures</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>TLS encryption and API authentication for all platform access</li>
                <li>No sensitive data stored related to crypto transactions</li>
                <li>Full control remains with the merchant and their connected wallets</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">8. Target Users</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Registered businesses (merchants)</li>
                <li>Crypto-accepting stores, service providers, and eCommerce platforms</li>
                <li>No individual (retail) user onboarding</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">9. Contact</h2>
              <p>
                📧 <a href="mailto:support@auraspay.com" className="text-blue-600 hover:underline">support@auraspay.com</a>
              </p>
            </section>
          </div>

          <div className="mt-12 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              © 2025 AURAS Technologies MENA FZCO. All rights reserved.
            </p>
          </div>
        </div>
      </div>
      </AppLayout>
    </>
  );
};

export default ServiceDescription;
