import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const RefundPolicy = () => {
  return (
    <>
      <Head>
        <title>Refund Policy - Auras Pay</title>
        <meta name="description" content="Refund Policy for Auras Pay - AURAS Technologies MENA FZCO" />
      </Head>

      <AppLayout>
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Refund Policy
            </h1>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <strong>AURAS Technologies MENA FZCO</strong>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
              <strong>Effective Date:</strong> 1 December 2025
            </p>

            <div className="space-y-6 text-gray-700 dark:text-gray-300">
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  1. Nature of Service and Irreversibility of On-Chain Transactions
                </h2>
                <p className="mb-3">
                  Auras Pay operates exclusively as a non-custodial distributed ledger technology (DLT) platform. The Company does not receive, store, transmit, or control any virtual assets on behalf of users.
                </p>
                <p className="mb-3">
                  All cryptocurrency payments facilitated through Auras Pay occur directly between the merchant and the customer on a public blockchain network.
                </p>
                <p className="mb-2">Accordingly:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Auras Pay has no technical or legal ability to reverse, cancel, or refund any blockchain transaction.</li>
                  <li>All on-chain transfers are final, irreversible, and not subject to chargebacks once broadcast to the network.</li>
                  <li>Any refund related to a customer purchase must be handled solely and directly between the merchant and the customer.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  2. Refunds Relating to Subscription Fees or Transaction Credits
                </h2>
                <p className="mb-3">
                  Auras Pay offers subscription plans and prepaid transaction credits. Refunds for these fees may be considered only under the following circumstances:
                </p>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 mt-4">
                  2.1 Eligible Refunds
                </h3>
                <p className="mb-2">A refund request may be approved if:</p>
                <ul className="list-none ml-4 space-y-1">
                  <li>a) A billing error occurred resulting in an incorrect charge;</li>
                  <li>b) A material technical failure of the Auras Pay platform prevented the user from accessing the service;</li>
                  <li>c) The user cancels a new subscription within seven (7) days of activation, provided that no transaction credits have been consumed.</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 mt-4">
                  2.2 Non-Eligible Refunds
                </h3>
                <p className="mb-2">Refunds will not be issued for:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Consumed transaction credits;</li>
                  <li>Subscription periods during which the service was accessed or used;</li>
                  <li>Free trials that converted to paid plans after usage;</li>
                  <li>Inability to process payments due to incorrect merchant wallet configuration, network congestion, or third-party system failures;</li>
                  <li>User errors relating to crypto transfers.</li>
                </ul>
                <p className="mt-3">
                  Auras Pay is not responsible for losses arising from network downtime, gas-fee fluctuations, incorrect wallet addresses, or blockchain-related risks inherent to decentralized systems.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  3. Merchant Responsibility for Customer Refunds
                </h2>
                <p className="mb-2">Merchants utilizing Auras Pay acknowledge and agree that:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>They bear full and exclusive responsibility for issuing refunds to their customers;</li>
                  <li>Refunds must be executed by sending cryptocurrency directly back to the customer&apos;s wallet address;</li>
                  <li>Auras Pay does not mediate disputes, process chargebacks, or intervene in merchant–customer relationships.</li>
                </ul>
                <p className="mt-3">
                  Each merchant remains independently responsible for compliance with applicable consumer protection and commercial laws in their jurisdiction.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  4. Refund Request Procedure (Auras Pay Fees Only)
                </h2>
                <p className="mb-2">
                  Requests concerning subscription fees or transaction credits must be submitted to:
                </p>
                <p className="mb-3 ml-4">
                  📩 <a href="mailto:support@auraspay.com" className="text-blue-600 hover:underline">support@auraspay.com</a>
                </p>
                <p className="mb-2">The request must include:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Registered account email address;</li>
                  <li>Date and description of the charge;</li>
                  <li>Reason for the refund request;</li>
                  <li>Supporting documentation, if applicable.</li>
                </ul>
                <p className="mt-3">
                  Auras Pay will review all requests and respond within five (5) business days.
                  Approval of any refund is solely at the discretion of Auras Technologies MENA FZCO.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  5. Amendments to This Policy
                </h2>
                <p>
                  Auras Technologies MENA FZCO reserves the right to amend, update, or modify this Refund Policy at any time. Any revisions will take effect upon publication on the Auras Pay website. Continued use of the platform constitutes acceptance of the updated terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                  6. Governing Law
                </h2>
                <p>
                  This Refund Policy shall be governed by and construed in accordance with the laws applicable in the Dubai Multi Commodities Centre (DMCC), United Arab Emirates, without regard to conflict-of-law principles.
                </p>
              </section>
            </div>

            <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                Last Updated: 1 December 2025 | © 2025 AURAS Technologies MENA FZCO. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </AppLayout>
    </>
  );
};

export default RefundPolicy;
