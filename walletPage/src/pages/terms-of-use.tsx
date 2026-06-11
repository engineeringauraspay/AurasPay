import Head from "next/head";
import AppLayout from "@/common/layouts/AppLayout";
import Container from "@/common/components/containers/Container";
import InnerContainer from "@/common/components/containers/InnerContainer";

export default function TermsOfUse() {
  return (
    <>
      <Head>
        <title>Terms of Use - AURAS Wallet</title>
        <meta name="description" content="Terms of Use for AURAS Wallet" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <AppLayout>
        <Container>
          <InnerContainer>
            <div className="prose prose-invert max-w-4xl mx-auto pt-32 pb-16 px-6">
              <h1 className="text-4xl font-bold mb-4">Terms of Use – Auras Wallet</h1>
              <p className="text-gray-400 mb-2">Effective Date: 30/04/2025</p>
              <p className="text-gray-400 mb-2">Legal Entity: AURAS Technologies MENA FZCO</p>
              <p className="text-gray-400 mb-8">Jurisdiction: Dubai, United Arab Emirates</p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                By downloading, installing, or using the Auras Wallet mobile application, you ("User") agree to be bound by these 
                Terms of Use. If you do not agree with these terms, please do not use the application.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">2. Nature of the Service</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                Auras Wallet is a non-custodial mobile crypto wallet that allows users to interact directly with decentralized 
                protocols on the Solana blockchain. The app does not store private keys, does not process or hold funds, and does 
                not provide brokerage, exchange, custody, or settlement services.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">3. Eligibility</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                You must be at least 18 years old and have full legal capacity to use this application. By using Auras Wallet, you 
                confirm that you meet these criteria.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">4. User Responsibilities</h2>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-6">
                <li>You are solely responsible for safeguarding your private keys and recovery phrase (24 words).</li>
                <li>Auras Wallet has no access to your wallet or funds and cannot restore lost access.</li>
                <li>You agree not to use the app for illegal activities, including but not limited to money laundering, terrorist financing, or fraud.</li>
              </ul>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">5. Third-Party Services</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                Auras Wallet integrates with third-party services, including but not limited to:
              </p>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-4">
                <li>Jupiter Aggregator for token swaps</li>
                <li>MoonPay for fiat-to-crypto transactions</li>
                <li>DingConnect for gift card services</li>
                <li>Virtual card issuers (e.g., NymCard) for prepaid cards</li>
              </ul>

              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 my-6">
                <p className="text-gray-300 leading-relaxed mb-2">
                  Your interaction with these services is governed by their respective terms and privacy policies. Auras Wallet is 
                  not responsible for any losses, failures, or disputes arising from third-party services.
                </p>
              </div>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">6. No Financial Advice</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                Auras Wallet does not offer financial, legal, or investment advice. Any display of market data or tokens is for 
                informational purposes only. You are solely responsible for your decisions.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">7. Intellectual Property</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                All content, branding, logos, and designs within the app are the intellectual property of AURAS Technologies MENA 
                FZCO and may not be reproduced or redistributed without written permission.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">8. Disclaimer of Warranties</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                The application is provided "as is" and "as available" without warranties of any kind. We do not guarantee 
                uninterrupted access, error-free performance, or security from third-party attacks.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">9. Limitation of Liability</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                To the maximum extent permitted by law, AURAS Technologies MENA FZCO shall not be liable for any indirect, 
                incidental, special, or consequential damages arising out of the use or inability to use the application or any 
                connected service.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">10. Termination</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                We reserve the right to suspend or terminate your access to the application at any time and for any reason, 
                including but not limited to suspected violation of these terms.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">11. Governing Law</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                These terms shall be governed and interpreted in accordance with the laws of Dubai, United Arab Emirates. Any 
                disputes arising from or in connection with this agreement shall be subject to the exclusive jurisdiction of UAE 
                courts.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">12. Updates to These Terms</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                We may update these Terms of Use from time to time. Continued use of the application after changes constitutes 
                your acceptance of the updated terms.
              </p>

              <hr className="border-gray-700 my-8" />

              <h2 className="text-2xl font-bold mt-8 mb-4">13. Contact</h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                For legal or support inquiries, please contact:<br />
                📧 <a href="mailto:support@auraspay.com" className="text-purple-400 hover:text-purple-300">support@auraspay.com</a>
              </p>
            </div>
          </InnerContainer>
        </Container>
      </AppLayout>
    </>
  );
}
