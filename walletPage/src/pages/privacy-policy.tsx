import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";
import Container from "@/common/components/containers/Container";
import InnerContainer from "@/common/components/containers/InnerContainer";

export default function PrivacyPolicy() {
  return (
    <>
      <Head>
        <title>Privacy Policy - AURAS Wallet</title>
        <meta name="description" content="Privacy Policy for AURAS Wallet" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <AppLayout>
        <Container>
          <InnerContainer>
            <div className="prose prose-invert max-w-4xl mx-auto pt-32 pb-16 px-6">
              <h1 className="text-4xl font-bold mb-4">Privacy Policy – Auras Wallet</h1>
              <p className="text-gray-400 mb-8">Effective Date: October 15, 2025</p>
              
              <p className="text-gray-300 leading-relaxed mb-8">
                AURAS Technologies MENA FZCO ("we", "our", or "Auras Wallet") is committed to protecting your privacy. 
                This Privacy Policy explains how we collect, use, and protect information when you use the Auras Wallet mobile application.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">1. Nature of the Service</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                Auras Wallet is a non-custodial mobile crypto wallet built on the Solana blockchain. We do not have access to your 
                private keys, seed phrase, or wallet contents. All sensitive data is securely stored locally on your device and under 
                your full control.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">2. Data We Collect</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                We do not collect or store blockchain transaction data or private wallet information.
              </p>
              <p className="text-gray-300 leading-relaxed mb-4">
                However, we may collect the following non-sensitive, technical and optional data:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-6">
                <li>Email address (only if you choose to register for preferences or support)</li>
                <li>Device type, OS version, language settings</li>
                <li>IP address (collected via third-party analytics tools)</li>
                <li>App usage patterns and crash reports</li>
              </ul>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">3. Analytics and Tracking</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                We use third-party tools such as Google Firebase, Google Analytics, and Crashlytics to:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-4">
                <li>Monitor performance</li>
                <li>Identify and fix bugs</li>
                <li>Improve user experience</li>
                <li>Analyze aggregated usage metrics</li>
              </ul>
              <p className="text-gray-300 leading-relaxed mb-6">
                These tools may collect anonymized technical data as mentioned above. No wallet or financial data is tracked or 
                linked to your blockchain activity.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">4. Third-Party Integrations</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                Auras Wallet integrates with external service providers to enhance user experience and functionality. These integrations 
                include, but are not limited to:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-4">
                <li>Jupiter Aggregator for decentralized token swaps</li>
                <li>MoonPay for fiat-to-crypto purchases</li>
                <li>DingConnect, a licensed third-party platform, for gift card top-ups and digital vouchers</li>
                <li>Licensed virtual card issuers (e.g., NymCard) for issuing prepaid virtual payment cards</li>
              </ul>
              
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 my-6">
                <p className="text-gray-300 leading-relaxed mb-4">
                  When using gift card or virtual card features, users may be required to complete Know Your Customer (KYC) procedures. 
                  All KYC, identity verification, card issuance, and compliance obligations are managed entirely by the respective 
                  licensed third-party provider. Auras Wallet does not store, process, or access any of your identity documents, 
                  payment card data, or transactions conducted through these services.
                </p>
              </div>

              <p className="text-gray-300 leading-relaxed mb-4">
                Each third-party provider operates independently under its own privacy policy. Use of these services is entirely 
                optional and initiated by the user.
              </p>

              <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-6 my-6">
                <p className="text-yellow-200 font-semibold mb-2">Important Disclaimer:</p>
                <p className="text-gray-300 leading-relaxed">
                  Auras Wallet is a non-custodial mobile application and does not qualify as a Virtual Asset Service Provider (VASP). 
                  We do not offer exchange, brokerage, custody, settlement, or remittance services. All on-chain interactions are 
                  peer-to-peer and fully controlled by the user, without any mediation by Auras Wallet or its operators.
                </p>
              </div>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">5. Customer Support</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                If you submit a support request (ticket) through the app, we may collect:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-4">
                <li>Your email address</li>
                <li>Description of the issue</li>
                <li>Device information (automatically included for troubleshooting)</li>
              </ul>
              <p className="text-gray-300 leading-relaxed mb-6">
                This data is used strictly to respond to your inquiry and resolve technical issues.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">6. Data Storage</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                We do not store any sensitive data (such as private keys) on our servers. All keys and wallet information remain on 
                your device.
              </p>
              <p className="text-gray-300 leading-relaxed mb-6">
                Support and optional analytics data may be processed by third-party providers, with servers potentially located outside 
                the UAE, including in the EU or US, under appropriate data protection safeguards.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">7. Your Rights</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                If you are located in the UAE, EU, or a jurisdiction with data privacy regulations, you have the right to:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-4">
                <li>Access your personal data</li>
                <li>Request correction or deletion</li>
                <li>Object to certain processing activities</li>
                <li>Withdraw consent (for analytics/tracking)</li>
              </ul>
              <p className="text-gray-300 leading-relaxed mb-6">
                To exercise these rights, contact: <a href="mailto:support@auraspay.com" className="text-purple-400 hover:text-purple-300">support@auraspay.com</a>
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">8. Data Retention</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                We retain optional technical data (e.g., crash logs or support tickets) only as long as necessary to fulfill the 
                purpose of collection or as required by law.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">9. Security Measures</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                We apply industry-standard encryption and access controls to ensure the confidentiality of all user data, even 
                non-sensitive data.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">10. Children's Privacy</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                Auras Wallet is not intended for use by individuals under the age of 18. We do not knowingly collect personal data 
                from minors. If we become aware that we have collected data from a minor without verified parental consent, we will 
                take steps to delete such information.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">11. Legal Basis Summary Table</h2>
              <div className="overflow-x-auto mb-6">
                <table className="min-w-full border border-gray-700">
                  <thead className="bg-gray-800">
                    <tr>
                      <th className="border border-gray-700 px-4 py-2 text-left">Data Type</th>
                      <th className="border border-gray-700 px-4 py-2 text-left">Purpose</th>
                      <th className="border border-gray-700 px-4 py-2 text-left">Legal Basis</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr>
                      <td className="border border-gray-700 px-4 py-2">Email (optional)</td>
                      <td className="border border-gray-700 px-4 py-2">Account preferences, support</td>
                      <td className="border border-gray-700 px-4 py-2">Consent / Legitimate Interest</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-700 px-4 py-2">Device info</td>
                      <td className="border border-gray-700 px-4 py-2">Analytics, troubleshooting</td>
                      <td className="border border-gray-700 px-4 py-2">Legitimate Interest</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-700 px-4 py-2">IP address</td>
                      <td className="border border-gray-700 px-4 py-2">Security, analytics</td>
                      <td className="border border-gray-700 px-4 py-2">Legitimate Interest</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-700 px-4 py-2">Crash logs</td>
                      <td className="border border-gray-700 px-4 py-2">Bug fixing, diagnostics</td>
                      <td className="border border-gray-700 px-4 py-2">Legitimate Interest</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">12. Third-Party Policy Links</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                Some key providers linked to Auras Wallet include:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-6">
                <li>Crypto tools providers</li>
                <li>Jupiter</li>
              </ul>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">13. No Sale / No Tracking Disclaimer</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                We do not sell your personal data. Auras Wallet does not respond to "Do Not Track" browser signals due to lack of 
                universal support.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">14. Financial Risk Disclaimer</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                Auras Wallet does not provide financial advice. Prices, token values, or conversion rates may vary based on external 
                protocols and real-time market conditions. Use of third-party swap, purchase, or card services is at your own 
                discretion and risk.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">15. Changes to This Policy</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                This policy may be updated from time to time. Continued use of the app implies acceptance of any changes.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">16. Jurisdiction and Compliance</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                AURAS Technologies MENA FZCO is a UAE-registered entity and complies with:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-6">
                <li>Federal Decree Law No. 45 of 2021 (UAE Personal Data Protection Law)</li>
                <li>Relevant international data protection standards including the General Data Protection Regulation (GDPR) for users in the EU</li>
              </ul>
            </div>
          </InnerContainer>
        </Container>
      </AppLayout>
    </>
  );
}
