import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Mail, FileText } from 'lucide-react';

export default function PrivacyPolicyWalletPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-purple-600" />
              <h1 className="text-3xl font-bold text-gray-900">Privacy Policy – Auras Wallet</h1>
            </div>
            <Link
              to="/help/wallet"
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-purple-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Help
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12">
          {/* Effective Date */}
          <div className="mb-8 pb-6 border-b border-gray-200">
            <p className="text-lg text-gray-600">
              <strong>Effective Date:</strong> January 15, 2025
            </p>
            <p className="text-gray-600 mt-3">
              AURAS Technologies MENA FZCO ("we", "our", or "Auras Wallet") is committed to protecting your privacy.
              This Privacy Policy explains how we collect, use, and protect information when you use the Auras Wallet mobile application.
            </p>
          </div>

          {/* Content Sections */}
          <div className="space-y-8">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Nature of the Service</h2>
              <p className="text-gray-700 leading-relaxed">
                Auras Wallet is a non-custodial mobile crypto wallet built on the Solana blockchain. We do not have access to your private keys, seed phrase, or wallet contents. All sensitive data is securely stored locally on your device and under your full control.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Data We Collect</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                We do not collect or store blockchain transaction data or private wallet information.
              </p>
              <p className="text-gray-700 leading-relaxed mb-3">
                However, we may collect the following non-sensitive, technical and optional data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Email address (only if you choose to register for preferences or support)</li>
                <li>Device type, OS version, language settings</li>
                <li>IP address (collected via third-party analytics tools)</li>
                <li>App usage patterns and crash reports</li>
              </ul>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Analytics and Tracking</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                We use third-party tools such as Google Firebase, Google Analytics, and Crashlytics to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mb-4">
                <li>Monitor performance</li>
                <li>Identify and fix bugs</li>
                <li>Improve user experience</li>
                <li>Analyze aggregated usage metrics</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                These tools may collect anonymized technical data as mentioned above. No wallet or financial data is tracked or linked to your blockchain activity.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Third-Party Integrations</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Auras Wallet integrates with external service providers to enhance user experience and functionality. These integrations include, but are not limited to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mb-4">
                <li>Jupiter Aggregator for decentralized token swaps</li>
                <li>MoonPay for fiat-to-crypto purchases</li>
                <li>DingConnect, a licensed third-party platform, for gift card top-ups and digital vouchers</li>
                <li>Licensed virtual card issuers (e.g., NymCard) for issuing prepaid virtual payment cards</li>
              </ul>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                <p className="text-gray-800 leading-relaxed">
                  <strong>Important:</strong> When using gift card or virtual card features, users may be required to complete Know Your Customer (KYC) procedures.
                  All KYC, identity verification, card issuance, and compliance obligations are managed entirely by the respective licensed third-party provider.
                  Auras Wallet does not store, process, or access any of your identity documents, payment card data, or transactions conducted through these services.
                </p>
              </div>

              <p className="text-gray-700 leading-relaxed mb-4">
                Each third-party provider operates independently under its own privacy policy. Use of these services is entirely optional and initiated by the user.
              </p>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
                <p className="text-gray-800 leading-relaxed">
                  <strong>Important Disclaimer:</strong> Auras Wallet is a non-custodial mobile application and does not qualify as a Virtual Asset Service Provider (VASP).
                  We do not offer exchange, brokerage, custody, settlement, or remittance services. All on-chain interactions are peer-to-peer and fully controlled by the user, without any mediation by Auras Wallet or its operators.
                </p>
              </div>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Customer Support</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                If you submit a support request (ticket) through the app, we may collect:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mb-4">
                <li>Your email address</li>
                <li>Description of the issue</li>
                <li>Device information (automatically included for troubleshooting)</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                This data is used strictly to respond to your inquiry and resolve technical issues.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Storage</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                We do not store any sensitive data (such as private keys) on our servers. All keys and wallet information remain on your device.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Support and optional analytics data may be processed by third-party providers, with servers potentially located outside the UAE, including in the EU or US, under appropriate data protection safeguards.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Your Rights</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                If you are located in the UAE, EU, or a jurisdiction with data privacy regulations, you have the right to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mb-4">
                <li>Access your personal data</li>
                <li>Request correction or deletion</li>
                <li>Object to certain processing activities</li>
                <li>Withdraw consent (for analytics/tracking)</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                To exercise these rights, contact: <a href="mailto:support@auraspay.com" className="text-purple-600 hover:underline">support@auraspay.com</a>
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Data Retention</h2>
              <p className="text-gray-700 leading-relaxed">
                We retain optional technical data (e.g., crash logs or support tickets) only as long as necessary to fulfill the purpose of collection or as required by law.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Security Measures</h2>
              <p className="text-gray-700 leading-relaxed">
                We apply industry-standard encryption and access controls to ensure the confidentiality of all user data, even non-sensitive data.
              </p>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Children's Privacy</h2>
              <p className="text-gray-700 leading-relaxed">
                Auras Wallet is not intended for use by individuals under the age of 18. We do not knowingly collect personal data from minors.
                If we become aware that we have collected data from a minor without verified parental consent, we will take steps to delete such information.
              </p>
            </section>

            {/* Section 11 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Legal Basis Summary Table</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Data Type</th>
                      <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Purpose</th>
                      <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Legal Basis</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Email (optional)</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Account preferences, support</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Consent / Legitimate Interest</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Device info</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Analytics, troubleshooting</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Legitimate Interest</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">IP address</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Security, analytics</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Legitimate Interest</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Crash logs</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Bug fixing, diagnostics</td>
                      <td className="border border-gray-300 px-4 py-3 text-gray-700">Legitimate Interest</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 12 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Third-Party Policy Links</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Some key providers linked to Auras Wallet include:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Crypto tools providers</li>
                <li>Jupiter</li>
              </ul>
            </section>

            {/* Section 13 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">13. No Sale / No Tracking Disclaimer</h2>
              <p className="text-gray-700 leading-relaxed">
                We do not sell your personal data. Auras Wallet does not respond to "Do Not Track" browser signals due to lack of universal support.
              </p>
            </section>

            {/* Section 14 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Financial Risk Disclaimer</h2>
              <p className="text-gray-700 leading-relaxed">
                Auras Wallet does not provide financial advice. Prices, token values, or conversion rates may vary based on external protocols and real-time market conditions.
                Use of third-party swap, purchase, or card services is at your own discretion and risk.
              </p>
            </section>

            {/* Section 15 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">15. Changes to This Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                This policy may be updated from time to time. Continued use of the app implies acceptance of any changes.
              </p>
            </section>

            {/* Section 16 */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">16. Jurisdiction and Compliance</h2>
              <p className="text-gray-700 leading-relaxed">
                AURAS Technologies MENA FZCO is a UAE-registered entity and complies with:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mt-3">
                <li>Federal Decree Law No. 45 of 2021 (UAE Personal Data Protection Law)</li>
                <li>Relevant international data protection standards including the General Data Protection Regulation (GDPR) for users in the EU</li>
              </ul>
            </section>
          </div>

          {/* Footer Contact */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Mail className="w-8 h-8 text-purple-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Questions about this policy?</h3>
                  <p className="text-gray-700 mb-3">
                    If you have any questions about this Privacy Policy or how we handle your data, please contact us:
                  </p>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>AURAS Technologies MENA FZCO</strong></p>
                    <p>License: DMCC-975093</p>
                    <p>Location: Dubai, UAE</p>
                    <p>Email: <a href="mailto:support@auraspay.com" className="text-purple-600 hover:underline">support@auraspay.com</a></p>
                    <p>Website: <a href="https://www.auraspay.com" target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">www.auraspay.com</a></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-6 text-sm">
            <Link to="/help/wallet" className="text-purple-600 hover:underline flex items-center gap-1">
              <FileText className="w-4 h-4" />
              Wallet Help
            </Link>
            <Link to="/help" className="text-purple-600 hover:underline flex items-center gap-1">
              <FileText className="w-4 h-4" />
              AURAS Pay Help
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
