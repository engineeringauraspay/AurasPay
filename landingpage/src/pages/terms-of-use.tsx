import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const TermsOfUse = () => {
  return (
    <>
      <Head>
        <title>Terms of Use - Auras Pay</title>
        <meta name="description" content="Terms of Use for Auras Pay - AURAS Technologies MENA FZCO" />
      </Head>

      <AppLayout>
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Terms of Use – Auras Pay
          </h1>

          <div className="text-sm text-gray-600 dark:text-gray-400 mb-8 space-y-1">
            <p><strong>Effective Date:</strong> 30/04/2025</p>
            <p><strong>Legal Entity:</strong> AURAS Technologies MENA FZCO</p>
            <p><strong>Jurisdiction:</strong> Dubai, United Arab Emirates</p>
          </div>

          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">1. Acceptance of Terms</h2>
              <p>
                By registering and using Auras Pay ("Service"), the merchant ("You" or "Merchant") agrees to these Terms of Use. If you do not agree, you may not access or use the service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">2. Nature of the Service</h2>
              <p>
                Auras Pay is a non-custodial blockchain payment gateway that enables merchants to receive direct on-chain payments from their customers. Auras Pay is provided as a Software-as-a-Service (SaaS) platform and does not hold, transfer, or process any fiat or crypto funds on behalf of merchants or customers.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">3. Merchant Eligibility</h2>
              <p>To use Auras Pay, you must:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Be a registered business entity</li>
                <li>Provide accurate business and identity documentation</li>
                <li>Complete KYC verification via a licensed third-party provider</li>
              </ul>
              <p className="mt-3">
                You are responsible for ensuring that all data you provide is truthful and up to date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">4. Service Fees</h2>
              <p>
                Merchants agree to pay fixed subscription fees for use of the Auras Pay platform. These fees are collected off-chain via bank transfer or approved payment processor.
              </p>
              <p className="mt-3">
                Auras Pay does not charge per transaction and does not take custody of funds.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">5. Payment Flow</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Customers pay merchants directly via on-chain transactions</li>
                <li>Auras Pay only facilitates the user interface, payment links, and technical tools to enable this interaction</li>
                <li>The company has no involvement in the transfer, custody, or exchange of virtual assets</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">6. Merchant Responsibilities</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>You are responsible for integrating Auras Pay's tools securely into your systems (e.g., API, plugins)</li>
                <li>You must ensure compliance with applicable local laws in your jurisdiction</li>
                <li>You shall not use the platform for any prohibited or unlawful purpose, including money laundering or fraud</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">7. Data Use and Compliance</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Auras Pay may collect business-related data and analytics to improve service delivery</li>
                <li>Personal data is handled in accordance with our Privacy Policy</li>
                <li>All KYC/AML requirements are fulfilled through licensed third-party providers, not directly by Auras Pay</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">8. Third-Party Services</h2>
              <p>
                The platform may integrate with third-party tools or services. Auras Technologies MENA FZCO shall not be held responsible for errors, failures, or liabilities arising from external services used in connection with the platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">9. Intellectual Property</h2>
              <p>
                All intellectual property related to the Auras Pay platform, including code, design, branding, and documentation, remains the sole property of AURAS Technologies MENA FZCO.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">10. Limitation of Liability</h2>
              <p>
                Auras Pay is provided "as is" without warranties of any kind. To the extent permitted by law, we disclaim all liability for losses, damages, or claims arising from your use of the platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">11. Termination</h2>
              <p>We reserve the right to suspend or terminate your access to the platform in case of:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Violation of these terms</li>
                <li>Fraudulent or unlawful activity</li>
                <li>Non-payment of subscription fees</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">12. Governing Law</h2>
              <p>
                These terms are governed by the laws of the United Arab Emirates. Any disputes shall be subject to the exclusive jurisdiction of the courts in Dubai.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">13. Amendments</h2>
              <p>
                These Terms of Use may be updated from time to time. Your continued use of the platform after such updates signifies your acceptance of the revised terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">14. Contact</h2>
              <p>For support or legal inquiries:</p>
              <p className="mt-2">
                📧 <a href="mailto:support@auraspay.com" className="text-blue-600 hover:underline">support@auraspay.com</a>
              </p>
            </section>
          </div>

          <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Last Updated: 30/04/2025 | © 2025 AURAS Technologies MENA FZCO. All rights reserved.
            </p>
          </div>
        </div>
      </div>
      </AppLayout>
    </>
  );
};

export default TermsOfUse;
