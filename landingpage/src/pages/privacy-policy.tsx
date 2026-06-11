import React from "react";
import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";

const PrivacyPolicy = () => {
  return (
    <>
      <Head>
        <title>Privacy Policy - Auras Pay</title>
        <meta name="description" content="Privacy Policy for Auras Pay - GDPR & UAE Compliant" />
      </Head>

      <AppLayout>
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Privacy Policy (GDPR & UAE-Compliant)
          </h1>

          <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
            <strong>Effective Date:</strong> 30/04/2025
          </p>

          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <p>
              AURAS Technologies MENA FZCO ("we", "our", or "Auras Pay") respects your privacy and is committed to protecting personal data in compliance with both the General Data Protection Regulation (GDPR) and the UAE Federal Decree Law No. 45 of 2021 on Personal Data Protection.
            </p>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">1. Who We Are</h2>
              <p>
                Auras Pay is a blockchain-based, non-custodial crypto payment gateway operated by AURAS Technologies MENA FZCO, a company registered in Dubai, United Arab Emirates. We do not hold or transfer customer or merchant funds. Our service is a software-as-a-service (SaaS) solution for merchants accepting direct on-chain crypto payments.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">2. Data We Collect</h2>
              <p>When registering for our service, we collect:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Full name</li>
                <li>Email address</li>
                <li>Mobile number</li>
                <li>Store name</li>
                <li>Wallet address (optional)</li>
              </ul>
              <p className="mt-3">
                <strong>Note:</strong> Know Your Customer (KYC) checks are conducted through licensed third-party providers.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">3. Legal Basis for Processing</h2>
              <p>We process your data under:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Contractual necessity (to create and manage your account)</li>
                <li>Legal obligation (to comply with UAE and international regulations)</li>
                <li>Legitimate interests (to provide and improve our services)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">4. How We Use Your Data</h2>
              <p>We use your personal data to:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Create and maintain your merchant account</li>
                <li>Process payment gateway transactions</li>
                <li>Comply with KYC/AML requirements</li>
                <li>Send service-related notifications</li>
                <li>Improve our platform and user experience</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">5. Data Sharing and Third Parties</h2>
              <p>
                We may share your data with:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Licensed KYC/AML verification providers</li>
                <li>Cloud hosting services (data stored in secure, compliant data centers)</li>
                <li>Law enforcement or regulatory bodies when legally required</li>
              </ul>
              <p className="mt-3">
                We do not sell or rent your personal data to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">6. Data Retention</h2>
              <p>
                We retain your personal data for as long as your account is active or as needed to provide services. After account closure, we retain data for the minimum period required by UAE and international law (typically 5-7 years for financial records).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">7. Your Rights</h2>
              <p>Under GDPR and UAE law, you have the right to:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li><strong>Access:</strong> Request a copy of your personal data</li>
                <li><strong>Rectification:</strong> Correct inaccurate or incomplete data</li>
                <li><strong>Erasure:</strong> Request deletion of your data (subject to legal obligations)</li>
                <li><strong>Portability:</strong> Receive your data in a structured format</li>
                <li><strong>Object:</strong> Object to processing based on legitimate interests</li>
                <li><strong>Withdraw Consent:</strong> Where processing is based on consent</li>
              </ul>
              <p className="mt-3">
                To exercise your rights, contact us at: <a href="mailto:privacy@auraspay.com" className="text-blue-600 hover:underline">privacy@auraspay.com</a>
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">8. Security Measures</h2>
              <p>
                We implement industry-standard security measures including:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Encryption of data in transit and at rest</li>
                <li>Regular security audits and penetration testing</li>
                <li>Access controls and authentication mechanisms</li>
                <li>Secure blockchain infrastructure</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">9. International Data Transfers</h2>
              <p>
                If data is transferred outside the UAE or EEA, we ensure adequate protection through:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Standard Contractual Clauses (SCCs)</li>
                <li>Adequacy decisions</li>
                <li>Other legally approved transfer mechanisms</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">10. Cookies and Tracking</h2>
              <p>
                We use essential cookies to ensure platform functionality. Optional analytics cookies may be used with your consent. You can manage cookie preferences in your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">11. Children's Privacy</h2>
              <p>
                Our services are not intended for individuals under 18 years of age. We do not knowingly collect data from minors.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">12. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. Continued use of our services constitutes acceptance of the revised policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">13. Contact Us</h2>
              <p>For privacy-related inquiries, please contact:</p>
              <div className="mt-3 ml-4">
                <p><strong>AURAS Technologies MENA FZCO</strong></p>
                <p>Dubai, United Arab Emirates</p>
                <p>Email: <a href="mailto:privacy@auraspay.com" className="text-blue-600 hover:underline">privacy@auraspay.com</a></p>
                <p>Data Protection Officer: <a href="mailto:dpo@auraspay.com" className="text-blue-600 hover:underline">dpo@auraspay.com</a></p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">14. Supervisory Authority</h2>
              <p>
                If you are located in the EEA, you have the right to lodge a complaint with your local data protection authority. In the UAE, you may contact the UAE Data Office.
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

export default PrivacyPolicy;
