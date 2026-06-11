import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const RiskDisclosure = () => {
  return (
    <>
      <Head>
        <title>Risk Disclosure Statement - Auras Pay</title>
        <meta name="description" content="Risk Disclosure Statement for Auras Pay - AURAS Technologies MENA FZCO" />
      </Head>

      <AppLayout>
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Risk Disclosure Statement – Auras Pay
          </h1>

          <div className="text-sm text-gray-600 dark:text-gray-400 mb-8 space-y-1">
            <p><strong>Effective Date:</strong> 30/04/2025</p>
            <p><strong>Issued by:</strong> AURAS Technologies MENA FZCO</p>
          </div>

          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">1. Purpose of This Statement</h2>
              <p>
                This Risk Disclosure Statement is intended to inform merchants and users of Auras Pay ("you") of the potential risks associated with using blockchain-based systems and third-party services integrated within the Auras Pay platform. By using Auras Pay, you acknowledge that you understand and accept the following risks.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">2. No Custody or Asset Handling</h2>
              <p>
                Auras Pay is a non-custodial Software-as-a-Service (SaaS) platform. We do not hold, store, or transfer any fiat or virtual assets on behalf of merchants or customers. Payments are made directly from customer to merchant on-chain. Auras Pay is not a Virtual Asset Service Provider (VASP) and does not provide financial intermediation of any kind.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">3. Blockchain Risk</h2>
              <p>Use of blockchain technologies (such as Solana) involves inherent risks, including but not limited to:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Network congestion, delayed confirmations, or failed transactions</li>
                <li>Smart contract vulnerabilities or exploits</li>
                <li>Unexpected changes in transaction fees or protocol behavior</li>
                <li>Blockchain forks or governance changes that may impact functionality</li>
              </ul>
              <p className="mt-3">
                You are solely responsible for ensuring that your connected wallet addresses and integrations are correctly configured.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">4. Volatility of Virtual Assets</h2>
              <p>
                Virtual assets and tokens are subject to high market volatility, regulatory changes, and limited liquidity. Auras Pay does not guarantee or influence any asset price, transaction value, or token utility. Merchants are advised to conduct their own due diligence and risk assessment before accepting cryptocurrency payments.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">5. Third-Party Service Providers</h2>
              <p>Auras Pay may integrate or facilitate access to third-party services, such as:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Wallet providers</li>
                <li>On-chain payment relays</li>
                <li>Analytics dashboards</li>
                <li>Web3 utilities</li>
              </ul>
              <p className="mt-3">
                These services operate independently and are governed by their own terms and risks. Auras Pay is not liable for any technical failure, data loss, or damages arising from their use.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">6. Legal and Regulatory Risk</h2>
              <p>
                The legal and regulatory treatment of virtual assets varies across jurisdictions and may change without notice. You are solely responsible for ensuring that your use of Auras Pay is compliant with local laws, including but not limited to tax, licensing, or reporting obligations.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">7. System Availability and Downtime</h2>
              <p>
                While Auras Pay aims to maintain a high level of availability, we do not guarantee uninterrupted access. System downtime, maintenance, or third-party outages may affect the performance of the platform. We are not responsible for any loss of revenue or disruption caused by such events.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">8. Security</h2>
              <p>
                While Auras Pay does not hold any user funds or private keys, merchants are responsible for maintaining their own operational and cybersecurity controls. This includes proper wallet management, secure integration of APIs, and controlling access to merchant dashboards.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">9. No Financial Advice</h2>
              <p>
                Auras Pay does not provide financial, legal, or tax advice. All use of the platform is at your own risk. You are strongly advised to consult with professional advisors before making decisions involving digital assets.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">10. Acceptance of Risk</h2>
              <p>By using Auras Pay, you confirm that:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>You understand the technical and regulatory risks involved</li>
                <li>You accept full responsibility for your use of the platform</li>
                <li>You release AURAS Technologies MENA FZCO from liability arising from market loss, technical failure, or third-party service behavior</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">11. Contact</h2>
              <p>For any questions about this statement or clarification of terms, please contact:</p>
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

export default RiskDisclosure;
