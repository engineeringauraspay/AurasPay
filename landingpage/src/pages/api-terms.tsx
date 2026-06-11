import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const APITerms = () => {
  return (
    <>
      <Head>
        <title>API Terms of Use - Auras Pay</title>
        <meta name="description" content="API Terms of Use for Auras Pay - AURAS Technologies MENA FZCO" />
      </Head>

      <AppLayout>
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            API Terms of Use – Auras Pay
          </h1>

          <div className="text-sm text-gray-600 dark:text-gray-400 mb-8 space-y-1">
            <p><strong>Effective Date:</strong> 30/04/2025</p>
            <p><strong>Issued by:</strong> AURAS Technologies MENA FZCO</p>
            <p><strong>Jurisdiction:</strong> Dubai, United Arab Emirates</p>
          </div>

          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing or using the Auras Pay API ("API"), you ("Merchant" or "Developer") agree to comply with these API Terms of Use. If you do not accept these terms, you are not authorized to use the API.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">2. API Access and Licensing</h2>
              <p>
                Auras Technologies MENA FZCO grants you a limited, non-exclusive, non-transferable license to use the API solely for integrating your business with the Auras Pay platform.
              </p>
              <p className="mt-3">
                You may only use the API in accordance with these terms and the provided technical documentation.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">3. Use Restrictions</h2>
              <p>You agree not to:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Use the API in violation of any law, regulation, or third-party rights</li>
                <li>Share or expose your API credentials to unauthorized parties</li>
                <li>Attempt to reverse engineer, decompile, or replicate the API or its underlying systems</li>
                <li>Use the API for spamming, abusing system resources, or creating competing services</li>
                <li>Introduce malware, denial-of-service attacks, or interfere with Auras Pay's systems</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">4. Rate Limits and Fair Usage</h2>
              <p>
                Auras Pay may impose rate limits (e.g., number of API calls per minute/hour) to ensure platform stability.
              </p>
              <p className="mt-3">
                Excessive or abusive usage may result in temporary or permanent suspension of your access.
              </p>
              <div className="mt-3">
                <p className="font-semibold">Current default limits (unless agreed otherwise):</p>
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                  <li>60 requests per minute</li>
                  <li>1,000 requests per hour</li>
                </ul>
                <p className="mt-2 text-sm italic">These may change at any time without prior notice.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">5. Security and Data Protection</h2>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>You are responsible for keeping your API keys secure and confidential.</li>
                <li>You must notify Auras Pay immediately in case of any suspected API key compromise or misuse.</li>
                <li>Auras Pay is not responsible for unauthorized access resulting from your negligence.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">6. No Warranty</h2>
              <p>
                The API is provided "as is" without warranties of any kind. Auras Pay makes no guarantees about uptime, latency, or data accuracy. You acknowledge that API access may be interrupted or limited due to:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>System maintenance</li>
                <li>Technical failures</li>
                <li>Network outages</li>
                <li>Force majeure events</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">7. Liability Disclaimer</h2>
              <p>
                To the extent permitted by law, Auras Technologies MENA FZCO shall not be liable for any direct, indirect, incidental, or consequential damages arising from:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Your use or inability to use the API</li>
                <li>Errors or bugs in your own implementation</li>
                <li>Third-party interactions using the API</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">8. Termination of Access</h2>
              <p>Auras Pay reserves the right to revoke or suspend your API access at any time, without liability, for:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Breach of these terms</li>
                <li>Security risks</li>
                <li>Legal or compliance obligations</li>
                <li>Platform abuse</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">9. Ownership</h2>
              <p>
                All rights, title, and interest in the API, its structure, and associated documentation remain the sole property of AURAS Technologies MENA FZCO. Use of the API does not grant you any ownership or IP rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">10. Modification of Terms</h2>
              <p>
                We may modify these API Terms of Use at any time. Continued use of the API after changes are published constitutes your acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">11. Contact</h2>
              <p>For API support, abuse reports, or access requests:</p>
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

export default APITerms;
