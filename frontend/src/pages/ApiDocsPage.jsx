import React, { useState, useEffect } from 'react';
import { Copy, Check, ExternalLink, BookOpen, Code, Shield, Zap, Globe, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';
import Layout from '../components/Layout';

const ApiDocsPage = () => {
  const [copiedText, setCopiedText] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [isLoadingApiKey, setIsLoadingApiKey] = useState(true);

  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        // Check if user is logged in by checking for token
        const token = localStorage.getItem('token');
        if (token) {
          const response = await authAPI.getApiKeyInfo();
          if (response.data.data.hasApiKey) {
            setApiKey(response.data.data.apiKeyMasked);
          }
        }
      } catch (error) {
        console.error('Failed to fetch API key:', error);
        // Don't show error for public users
      } finally {
        setIsLoadingApiKey(false);
      }
    };

    fetchApiKey();
  }, []);

  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const CopyButton = ({ text, label, className = "" }) => (
    <button
      onClick={() => copyToClipboard(text, label)}
      className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 text-white rounded-md transition-colors ${className}`}
    >
      {copiedText === label ? (
        <>
          <Check className="w-4 h-4 text-green-400" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          Copy
        </>
      )}
    </button>
  );

  const CodeBlock = ({ children, language = "bash", copyText, copyLabel }) => (
    <div className="relative bg-gray-900 rounded-lg p-4 overflow-x-auto">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-gray-400 uppercase tracking-wide">{language}</span>
        {copyText && <CopyButton text={copyText} label={copyLabel} />}
      </div>
      <pre className="text-green-400 text-sm">
        <code>{children}</code>
      </pre>
    </div>
  );

  const sections = [
    { id: 'overview', title: 'Overview', icon: BookOpen },
    { id: 'authentication', title: 'Authentication', icon: Shield },
    { id: 'endpoints', title: 'Endpoints', icon: Globe },
    { id: 'webhooks', title: 'Webhooks', icon: Zap },
    { id: 'ecommerce-guide', title: 'E-commerce Guide', icon: Code },
    { id: 'merchant-integration', title: 'Merchant Integration', icon: Code },
    { id: 'webview-integration', title: 'WebView Integration', icon: Code },
    { id: 'examples', title: 'Examples', icon: Code },
  ];

  return (
    <Layout>
    <div className="">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full border border-blue-500/30 mb-6">
            <BookOpen className="w-6 h-6 text-blue-400" />
            <span className="text-blue-400 font-medium">API Documentation</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            AURAS Pay API
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Comprehensive guide to integrating multi-chain payment processing into your applications
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Navigation</h3>
              <nav className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-gray-700/30'
                    }`}
                  >
                    <section.icon className="w-4 h-4" />
                    {section.title}
                  </button>
                ))}
              </nav>

              {/* Quick Start */}
              <div className="mt-8 p-4 bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg border border-green-500/30">
                <h4 className="text-green-400 font-medium mb-2">Your API Key</h4>
                {localStorage.getItem('token') ? (
                  <>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-gray-300 bg-gray-800 px-2 py-1 rounded flex-1 truncate">
                        {isLoadingApiKey ? 'Loading...' : (apiKey || 'No API key found')}
                      </code>
                      {apiKey && !isLoadingApiKey && (
                        <CopyButton text={apiKey} label="api-key" className="text-xs px-2 py-1" />
                      )}
                    </div>
                    {!apiKey && !isLoadingApiKey && (
                      <p className="text-yellow-400 text-xs mt-2">
                        Generate an API key in the Settings page to get started
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-3">
                      Sign up to get your API key and start accepting crypto payments
                    </p>
                    <div className="flex gap-2 justify-center">
                      <a 
                        href="/register" 
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                      >
                        Sign Up Free
                      </a>
                      <a 
                        href="/login" 
                        className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-600 transition-colors"
                      >
                        Login
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-8">
            {/* Overview Section */}
            {activeSection === 'overview' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <BookOpen className="w-6 h-6 text-blue-400" />
                  Overview
                </h2>
                
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 text-lg leading-relaxed mb-6">
                    AURAS Pay is a powerful multi-chain payment processing API that allows merchants to create payment links,
                    process transactions, and manage payments seamlessly. Our API supports SOL, USDC, USDT, BTC, ETH, TRX, and BNB
                    across Solana, Ethereum, Bitcoin, TRON, and BNB Smart Chain — with automatic QR code generation for easy mobile payments.
                  </p>

                  <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30">
                      <h3 className="text-lg font-semibold text-blue-400 mb-3">Base URL</h3>
                      <CodeBlock 
                        language="url"
                        copyText={`${window.location.origin}/api`}
                        copyLabel="base-url"
                      >
                        {`${window.location.origin}/api`}
                      </CodeBlock>
                    </div>

                    <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30">
                      <h3 className="text-lg font-semibold text-green-400 mb-3">Rate Limit</h3>
                      <div className="text-gray-300">
                        <div className="flex justify-between">
                          <span>Requests:</span>
                          <span className="text-green-400">100/15min</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Method:</span>
                          <span className="text-green-400">Per IP</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-4">API Features</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      'Create payment links across 5 blockchains',
                      'Real-time payment verification',
                      'Webhook notifications for all payment events',
                      'Automatic payment expiration management',
                      'QR code generation for mobile payments',
                      'Support for SOL, USDC, USDT, BTC, ETH, TRX, and BNB',
                      'Webhook notifications with HMAC-SHA256 verification',
                      'Rate limiting and security features'
                    ].map((feature, index) => (
                      <div key={index} className="flex items-center gap-3 text-gray-300">
                        <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Authentication Section */}
            {activeSection === 'authentication' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Shield className="w-6 h-6 text-green-400" />
                  Authentication
                </h2>

                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">API Key Authentication</h3>
                    <p className="text-gray-300 mb-6">
                      You can authenticate using your API key in two ways:
                    </p>

                    <div className="grid lg:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-lg font-medium text-blue-400 mb-3">Option A: Authorization Bearer Header</h4>
                        <CodeBlock 
                          language="bash"
                          copyText={`curl -X POST ${window.location.origin}/api/v1/payment-links \\\n  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}" \\\n  -H "Content-Type: application/json"`}
                          copyLabel="bearer-auth"
                        >
{`curl -X POST ${window.location.origin}/api/v1/payment-links \\
  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}" \\
  -H "Content-Type: application/json"`}
                        </CodeBlock>
                      </div>

                      <div>
                        <h4 className="text-lg font-medium text-purple-400 mb-3">Option B: X-API-Key Header</h4>
                        <CodeBlock 
                          language="bash"
                          copyText={`curl -X POST ${window.location.origin}/api/v1/payment-links \\\n  -H "X-API-Key: ${apiKey || 'YOUR_API_KEY'}" \\\n  -H "Content-Type: application/json"`}
                          copyLabel="x-api-key"
                        >
{`curl -X POST ${window.location.origin}/api/v1/payment-links \\
  -H "X-API-Key: ${apiKey || 'YOUR_API_KEY'}" \\
  -H "Content-Type: application/json"`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>

                  {/* Security Best Practices */}
                  <div className="bg-gradient-to-r from-red-600/20 to-orange-600/20 rounded-lg p-6 border border-red-500/30">
                    <h4 className="text-red-400 font-medium mb-3">🔒 Security Best Practices</h4>
                    <div className="space-y-3 text-gray-300">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium">Never expose API keys</span> in frontend code - always use backend endpoints
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium">Always verify webhooks</span> using signature verification
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium">Implement rate limiting</span> on your payment endpoints
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium">Use HTTPS</span> for all payment-related endpoints
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Error Responses */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">Error Responses</h3>
                    <p className="text-gray-300 mb-4">All error responses follow this shape:</p>
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium text-white mb-2">400 — Validation Error</h5>
                        <CodeBlock language="json">
{`{
  "success": false,
  "error": "Validation failed",
  "details": [
    { "msg": "Label is required and must be less than 100 characters", "param": "label" }
  ]
}`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-white mb-2">400 — Business Logic Error</h5>
                        <CodeBlock language="json">
{`{ "success": false, "error": "Please provide a solana wallet address or configure it in your account settings." }`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-white mb-2">401 — Unauthorized</h5>
                        <CodeBlock language="json">
{`{ "success": false, "error": "Invalid or missing API key" }`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-white mb-2">404 — Not Found</h5>
                        <CodeBlock language="json">
{`{ "success": false, "error": "Payment link not found" }`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-white mb-2">429 — Rate Limited</h5>
                        <CodeBlock language="json">
{`{ "success": false, "error": "Too many requests, please try again later" }`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Endpoints Section */}
            {activeSection === 'endpoints' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Globe className="w-6 h-6 text-purple-400" />
                  API Endpoints
                </h2>

                <div className="space-y-8">
                  {/* Create Payment Link */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded">POST</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links</code>
                    </div>

                    <h4 className="text-lg font-semibold text-white mb-3">Create Payment Link</h4>
                    <p className="text-gray-300 mb-4">Create a new payment link on any supported network.</p>

                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium text-white mb-2">Request Body:</h5>
                        <CodeBlock
                          language="json"
                          copyText={JSON.stringify({
                            amount: 0.003,
                            currency: "ETH",
                            network: "ethereum",
                            label: "Order #1042",
                            message: "Thank you for your purchase!",
                            fiatAmount: 10.00,
                            fiatCurrency: "USD",
                            webhookUrl: "https://your-domain.com/webhook"
                          }, null, 2)}
                          copyLabel="create-payment-request"
                        >
{`{
  "amount": 0.003,
  "currency": "ETH",
  "network": "ethereum",
  "label": "Order #1042",
  "message": "Thank you for your purchase!",
  "fiatAmount": 10.00,
  "fiatCurrency": "USD",
  "webhookUrl": "https://your-domain.com/webhook"
}`}
                        </CodeBlock>
                      </div>

                      <div>
                        <h5 className="font-medium text-white mb-2">Parameters:</h5>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-gray-300">
                            <thead>
                              <tr className="border-b border-gray-700">
                                <th className="text-left py-2 text-blue-400">Parameter</th>
                                <th className="text-left py-2 text-blue-400">Type</th>
                                <th className="text-left py-2 text-blue-400">Required</th>
                                <th className="text-left py-2 text-blue-400">Description</th>
                              </tr>
                            </thead>
                            <tbody className="space-y-2">
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">amount</td>
                                <td className="py-2">number</td>
                                <td className="py-2 text-yellow-400">*</td>
                                <td className="py-2">Crypto amount (min: 0.000000001). Auto-calculated if <code className="text-purple-400">fiatAmount</code> is provided.</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">currency</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">"SOL", "USDC", "USDT", "ETH", "BTC", "TRX", or "BNB" (default: "SOL")</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">network</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">"solana", "ethereum", "bitcoin", "tron", or "bnb" — auto-detected from currency if omitted. Default mappings: SOL→solana, ETH→ethereum, BTC→bitcoin, TRX→tron, BNB→bnb. USDC/USDT default to solana — specify <code className="text-purple-400">network</code> explicitly for other chains.</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">label</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-green-400">✅</td>
                                <td className="py-2">Payment description shown to customer (max: 100 chars)</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">fiatAmount</td>
                                <td className="py-2">number</td>
                                <td className="py-2 text-yellow-400">*</td>
                                <td className="py-2">Fiat amount (e.g. 10.00). Auto-converts to crypto using live market price. Displayed on the payment page.</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">fiatCurrency</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">Fiat currency code: USD, EUR, GBP, AED, JPY, CAD, AUD, SGD, INR (default: "USD")</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">message</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">Additional message for the customer (max: 200 chars)</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">reference</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">Your internal order/transaction ID (max: 100 chars)</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">walletAddress</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">Override your default wallet address for this payment</td>
                              </tr>
                              <tr className="border-b border-gray-800">
                                <td className="py-2 font-mono text-purple-400">webhookUrl</td>
                                <td className="py-2">string</td>
                                <td className="py-2 text-gray-500">❌</td>
                                <td className="py-2">URL to receive payment status webhooks (HTTP and HTTPS accepted; HTTPS strongly recommended)</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3 text-sm text-blue-300">
                        <span className="text-yellow-400 font-bold">* </span>
                        Either <code className="text-purple-400">amount</code> or <code className="text-purple-400">fiatAmount</code> is required — but not both. Provide one and the other is calculated automatically using live market prices from CoinGecko. If you provide both, they are used as-is.
                      </div>

                      <div>
                        <h5 className="font-medium text-white mb-2">Success Response:</h5>
                        <CodeBlock language="json">
{`{
  "success": true,
  "message": "Payment link created successfully",
  "data": {
    "id": "5032daff-7f88-491f-...",
    "publicId": "pay_8305JV0mH3uMXihd8eJRXg",
    "amount": 0.003,
    "currency": "ETH",
    "network": "ethereum",
    "label": "Order #1042",
    "message": "Thank you for your purchase!",
    "fiatAmount": 10,
    "fiatCurrency": "USD",
    "status": "PENDING",
    "solanaPayUrl": "https://api.auraspay.com/api/ethereum-pay/...",
    "qrCodeData": "data:image/png;base64,...",
    "reference": null,
    "createdAt": "2025-01-01T12:00:00.000Z",
    "recipientWallet": "0xYourWalletAddress",
    "publicUrl": "https://auraspay.com/pay/pay_8305JV0mH3uMXihd8eJRXg"
  }
}`}
                        </CodeBlock>
                      </div>

                      <div className="bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg p-4 border border-green-500/30 mt-4">
                        <h5 className="text-green-400 font-medium mb-2">💡 E-commerce Tips:</h5>
                        <div className="text-gray-300 text-sm space-y-1">
                          <div>• Use <code className="text-purple-400">reference</code> to store your order ID for easy lookup</div>
                          <div>• Use <code className="text-purple-400">fiatAmount</code> + <code className="text-purple-400">fiatCurrency</code> to show the USD/EUR price on the payment page</div>
                          <div>• Always set <code className="text-purple-400">webhookUrl</code> for automatic order fulfillment on payment</div>
                          <div>• Share <code className="text-purple-400">publicUrl</code> with your customer — it opens the branded payment page</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Get Payment Details */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links/:id</code>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-white mb-3">Get Payment Details</h4>
                    <p className="text-gray-300 mb-4">Retrieve details of a specific payment. The <code className="text-purple-400">:id</code> must be the UUID <code className="text-purple-400">id</code> field from the create response — not the <code className="text-purple-400">publicId</code> (pay_xxx).</p>

                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "id": "5032daff-7f88-491f-...",
    "publicId": "pay_xxxxxxxxxxxx",
    "amount": 0.003,
    "currency": "ETH",
    "network": "ethereum",
    "label": "Order #1042",
    "message": "Thank you for your purchase!",
    "fiatAmount": 10,
    "fiatCurrency": "USD",
    "status": "PENDING",
    "solanaPayUrl": "https://api.auraspay.com/api/ethereum-pay/...",
    "qrCodeData": "data:image/png;base64,...",
    "recipientAddress": "0xYourWalletAddress",
    "transactionHash": null,
    "transactionSignature": null,
    "webhookUrl": "https://your-domain.com/webhook",
    "reference": "order-1042",
    "publicUrl": "https://auraspay.com/pay/pay_xxxxxxxxxxxx",
    "createdAt": "2025-01-01T12:00:00.000Z",
    "updatedAt": "2025-01-01T12:00:00.000Z",
    "verifiedAt": null
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* List Payment Links */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links</code>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-3">List Payment Links</h4>
                    <p className="text-gray-300 mb-4">Retrieve all your payment links with optional filtering.</p>
                    <div>
                      <h5 className="font-medium text-white mb-2">Query Parameters:</h5>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-gray-300">
                          <thead>
                            <tr className="border-b border-gray-700">
                              <th className="text-left py-2 text-blue-400">Parameter</th>
                              <th className="text-left py-2 text-blue-400">Type</th>
                              <th className="text-left py-2 text-blue-400">Description</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">page</td>
                              <td className="py-2">number</td>
                              <td className="py-2">Page number (default: 1)</td>
                            </tr>
                            <tr className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">limit</td>
                              <td className="py-2">number</td>
                              <td className="py-2">Items per page (default: 10)</td>
                            </tr>
                            <tr className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">status</td>
                              <td className="py-2">string</td>
                              <td className="py-2">Filter by PENDING, COMPLETED, EXPIRED, or FAILED</td>
                            </tr>
                            <tr className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">reference</td>
                              <td className="py-2">string</td>
                              <td className="py-2">Filter by your reference/order ID</td>
                            </tr>
                            <tr className="border-b border-gray-800">
                              <td className="py-2 font-mono text-purple-400">from_date</td>
                              <td className="py-2">string</td>
                              <td className="py-2">ISO date filter start (e.g. 2025-01-01)</td>
                            </tr>
                            <tr>
                              <td className="py-2 font-mono text-purple-400">to_date</td>
                              <td className="py-2">string</td>
                              <td className="py-2">ISO date filter end</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Verify Payment */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded">POST</span>
                      <code className="text-purple-400 font-mono">/api/v1/payment-links/:id/verify</code>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-3">Verify Payment</h4>
                    <p className="text-gray-300 mb-4">Trigger an on-demand blockchain check for a pending payment. The <code className="text-purple-400">:id</code> is the UUID from the create response. Useful if you want to confirm a payment without waiting for the automatic monitor.</p>

                    <div className="space-y-4">
                      <div>
                        <h5 className="font-medium text-white mb-2">Success Response (payment found on-chain):</h5>
                        <CodeBlock language="json">
{`{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "id": "5032daff-7f88-491f-...",
    "status": "COMPLETED",
    "transactionSignature": "5KqF8h9vN2mP3xT7...",
    "verifiedAt": "2025-01-01T12:05:00.000Z"
  }
}`}
                        </CodeBlock>
                      </div>
                      <div>
                        <h5 className="font-medium text-white mb-2">Pending Response (transaction not confirmed yet):</h5>
                        <CodeBlock language="json">
{`{
  "success": false,
  "error": "Transaction not found on blockchain yet. Please retry shortly.",
  "hint": "It may take 10–30 seconds for the transaction to be confirmed."
}`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>

                  {/* Account Info */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/account</code>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-3">Get Account Info</h4>
                    <p className="text-gray-300 mb-4">Retrieve your account details and API usage statistics.</p>
                    <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-3 mb-3 text-sm text-yellow-200">
                      <strong>Note:</strong> The <code className="text-purple-400">account</code> object uses <strong>snake_case</strong> field names. Only payment objects are camelCase.
                    </div>
                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "account": {
      "id": "user-uuid",
      "email": "merchant@example.com",
      "wallet_address": "YourSolanaWallet",
      "transaction_credits": 850,
      "status": "ACTIVE",
      "created_at": "2025-01-01T00:00:00.000Z"
    },
    "usage": {
      "totalPayments": 120,
      "apiPayments": 95,
      "dashboardPayments": 25,
      "completedPayments": 108,
      "creditsRemaining": 850
    }
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* Supported Tokens */}
                  <div className="border border-gray-700 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded">GET</span>
                      <code className="text-purple-400 font-mono">/api/v1/supported-tokens</code>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-3">Get Supported Tokens</h4>
                    <p className="text-gray-300 mb-4">Returns all supported networks and their available tokens.</p>
                    <CodeBlock language="json">
{`{
  "success": true,
  "data": {
    "networks": {
      "solana":   { "name": "Solana",          "tokens": ["SOL", "USDC", "USDT"] },
      "ethereum": { "name": "Ethereum",         "tokens": ["ETH", "USDC", "USDT"] },
      "bitcoin":  { "name": "Bitcoin",          "tokens": ["BTC"] },
      "tron":     { "name": "Tron",             "tokens": ["TRX", "USDT"] },
      "bnb":      { "name": "BNB Smart Chain",  "tokens": ["BNB", "USDC", "USDT"] }
    },
    "tokens": {
      "solana": [
        { "symbol": "SOL",  "name": "Solana",     "decimals": 9, "mint": null },
        { "symbol": "USDC", "name": "USD Coin",   "decimals": 6, "mint": "EPjFWdd5..." },
        { "symbol": "USDT", "name": "Tether USD", "decimals": 6, "mint": "Es9vMFrz..." }
      ],
      "ethereum": [
        { "symbol": "ETH",  "name": "Ethereum",   "decimals": 18, "address": null },
        { "symbol": "USDC", "name": "USD Coin",   "decimals": 6,  "address": "0xA0b86991..." },
        { "symbol": "USDT", "name": "Tether USD", "decimals": 6,  "address": "0xdAC17F95..." }
      ]
    }
  }
}`}
                    </CodeBlock>
                  </div>

                </div>
              </div>
            )}

            {/* Webhooks Section */}
            {activeSection === 'webhooks' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Zap className="w-6 h-6 text-yellow-400" />
                  Webhooks
                </h2>

                <div className="space-y-8">
                  {/* Introduction */}
                  <div>
                    <p className="text-gray-300 text-lg mb-6">
                      Webhooks allow you to receive real-time notifications about payment events.
                      When a payment status changes, AURAS Pay sends an HTTP POST request to your webhook URL with event details.
                    </p>

                    <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-6">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="text-blue-300 font-semibold mb-2">Important</h4>
                          <p className="text-blue-200 text-sm">
                            Always include a <code className="text-purple-400 bg-gray-800 px-2 py-1 rounded">webhookUrl</code> when creating payments
                            to receive real-time updates. Without webhooks, you'll need to manually poll for payment status.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Getting Started */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🚀 Getting Started</h3>

                    <div className="space-y-4">
                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-cyan-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</span>
                          <h4 className="text-white font-semibold">Get Your Webhook Secret</h4>
                        </div>
                        <p className="text-gray-300 text-sm ml-9">
                          Go to <span className="text-cyan-400">Settings → API Integration</span> and generate your webhook secret.
                          This secret is used to verify webhook signatures.
                        </p>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-cyan-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</span>
                          <h4 className="text-white font-semibold">Create Webhook Endpoint</h4>
                        </div>
                        <p className="text-gray-300 text-sm ml-9">
                          Set up an HTTPS endpoint on your server to receive webhook POST requests
                          (e.g., <code className="text-purple-400">https://your-domain.com/api/webhooks</code>).
                        </p>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-cyan-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">3</span>
                          <h4 className="text-white font-semibold">Include webhookUrl in Payments</h4>
                        </div>
                        <p className="text-gray-300 text-sm ml-9">
                          Add <code className="text-purple-400">webhookUrl</code> parameter when creating payment links via API.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Webhook Events */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">📋 Webhook Events</h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-8">
                      {[
                        { event: 'payment.created', description: 'Payment link created', color: 'blue' },
                        { event: 'payment.completed', description: 'Payment successfully completed', color: 'green' },
                        { event: 'payment.failed', description: 'Payment failed', color: 'red' },
                        { event: 'payment.expired', description: 'Payment expired (after 24 hours)', color: 'orange' }
                      ].map((item) => (
                        <div key={item.event} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                          <div className={`text-${item.color}-400 font-mono text-sm mb-2`}>{item.event}</div>
                          <div className="text-gray-300 text-sm">{item.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Webhook Headers */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">📨 Webhook Headers</h3>
                    <p className="text-gray-300 mb-4">Each webhook request includes the following headers:</p>

                    <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-700">
                            <th className="text-left py-2 text-cyan-400">Header</th>
                            <th className="text-left py-2 text-cyan-400">Description</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-300">
                          <tr className="border-b border-gray-800">
                            <td className="py-2 font-mono text-purple-400">X-AURAS-Signature</td>
                            <td className="py-2">HMAC-SHA256 signature for verification</td>
                          </tr>
                          <tr className="border-b border-gray-800">
                            <td className="py-2 font-mono text-purple-400">X-AURAS-Event</td>
                            <td className="py-2">Event type (e.g., payment.completed)</td>
                          </tr>
                          <tr className="border-b border-gray-800">
                            <td className="py-2 font-mono text-purple-400">X-AURAS-Delivery</td>
                            <td className="py-2">Unique delivery ID (UUID)</td>
                          </tr>
                          <tr>
                            <td className="py-2 font-mono text-purple-400">X-AURAS-Timestamp</td>
                            <td className="py-2">ISO 8601 timestamp</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Security - Signature Verification */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🔐 Security: Signature Verification</h3>

                    <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4 mb-6">
                      <div className="flex items-start gap-3">
                        <Shield className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="text-red-300 font-semibold mb-2">Security Warning</h4>
                          <p className="text-red-200 text-sm">
                            <strong>Always verify webhook signatures</strong> to ensure requests are from AURAS Pay and haven't been tampered with.
                            Never trust webhooks without signature verification!
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-300 mb-4">
                      Every webhook includes a <code className="text-purple-400 bg-gray-800 px-2 py-1 rounded">X-AURAS-Signature</code> header
                      containing an HMAC-SHA256 hash of the payload signed with your webhook secret.
                    </p>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3">Node.js Example</h4>
                    <CodeBlock
                      language="javascript"
                      copyText={`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  // Compute expected signature
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  const expectedHeader = \`sha256=\${expectedSignature}\`;

  // Constant-time comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedHeader)
    );
  } catch (e) {
    return false;
  }
}

// Usage in Express.js
app.post('/api/webhooks', express.json(), (req, res) => {
  const payload = req.body;
  const signature = req.headers['x-auras-signature'];
  const webhookSecret = process.env.AURAS_WEBHOOK_SECRET; // Your webhook secret

  // Verify signature
  if (!verifyWebhookSignature(payload, signature, webhookSecret)) {
    console.error('Invalid webhook signature!');
    return res.status(401).send('Unauthorized');
  }

  // Process webhook
  console.log('Webhook verified:', payload.event_type);

  if (payload.event_type === 'payment.completed') {
    // Update order status
    const paymentId = payload.data.payment.id;
    const txHash = payload.data.payment.transaction_signature;
    // ... your logic here
  }

  res.status(200).send('OK');
});`}
                      copyLabel="webhook-verify-nodejs"
                    >
{`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  // Compute expected signature
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  const expectedHeader = \`sha256=\${expectedSignature}\`;

  // Constant-time comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedHeader)
    );
  } catch (e) {
    return false;
  }
}

// Usage in Express.js
app.post('/api/webhooks', express.json(), (req, res) => {
  const payload = req.body;
  const signature = req.headers['x-auras-signature'];
  const webhookSecret = process.env.AURAS_WEBHOOK_SECRET; // Your webhook secret

  // Verify signature
  if (!verifyWebhookSignature(payload, signature, webhookSecret)) {
    console.error('Invalid webhook signature!');
    return res.status(401).send('Unauthorized');
  }

  // Process webhook
  console.log('Webhook verified:', payload.event_type);

  if (payload.event_type === 'payment.completed') {
    // Update order status
    const paymentId = payload.data.payment.id;
    const txHash = payload.data.payment.transaction_signature;
    // ... your logic here
  }

  res.status(200).send('OK');
});`}
                    </CodeBlock>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3 mt-6">PHP Example</h4>
                    <CodeBlock
                      language="php"
                      copyText={`<?php
function verifyWebhookSignature($payload, $signature, $secret) {
    // Compute expected signature
    $expectedSignature = hash_hmac('sha256', json_encode($payload), $secret);
    $expectedHeader = "sha256=" . $expectedSignature;

    // Constant-time comparison
    return hash_equals($expectedHeader, $signature);
}

// Usage in WordPress/PHP
$payload = json_decode(file_get_contents('php://input'), true);
$signature = $_SERVER['HTTP_X_AURAS_SIGNATURE'];
$webhookSecret = get_option('auras_webhook_secret'); // Your webhook secret

// Verify signature
if (!verifyWebhookSignature($payload, $signature, $webhookSecret)) {
    error_log('Invalid webhook signature!');
    http_response_code(401);
    exit('Unauthorized');
}

// Process webhook
error_log('Webhook verified: ' . $payload['event_type']);

if ($payload['event_type'] === 'payment.completed') {
    // Update order status
    $paymentId = $payload['data']['payment']['id'];
    $txHash = $payload['data']['payment']['transaction_signature'];
    // ... your logic here
}

http_response_code(200);
echo 'OK';
?>`}
                      copyLabel="webhook-verify-php"
                    >
{`<?php
function verifyWebhookSignature($payload, $signature, $secret) {
    // Compute expected signature
    $expectedSignature = hash_hmac('sha256', json_encode($payload), $secret);
    $expectedHeader = "sha256=" . $expectedSignature;

    // Constant-time comparison
    return hash_equals($expectedHeader, $signature);
}

// Usage in WordPress/PHP
$payload = json_decode(file_get_contents('php://input'), true);
$signature = $_SERVER['HTTP_X_AURAS_SIGNATURE'];
$webhookSecret = get_option('auras_webhook_secret'); // Your webhook secret

// Verify signature
if (!verifyWebhookSignature($payload, $signature, $webhookSecret)) {
    error_log('Invalid webhook signature!');
    http_response_code(401);
    exit('Unauthorized');
}

// Process webhook
error_log('Webhook verified: ' . $payload['event_type']);

if ($payload['event_type'] === 'payment.completed') {
    // Update order status
    $paymentId = $payload['data']['payment']['id'];
    $txHash = $payload['data']['payment']['transaction_signature'];
    // ... your logic here
}

http_response_code(200);
echo 'OK';
?>`}
                    </CodeBlock>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3 mt-6">Python Example</h4>
                    <CodeBlock
                      language="python"
                      copyText={`import hmac
import hashlib
import json

def verify_webhook_signature(payload, signature, secret):
    # Compute expected signature
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        json.dumps(payload).encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    expected_header = f"sha256={expected_signature}"

    # Constant-time comparison
    return hmac.compare_digest(expected_header, signature)

# Usage in Flask/Django
from flask import Flask, request, abort

app = Flask(__name__)

@app.route('/api/webhooks', methods=['POST'])
def handle_webhook():
    payload = request.get_json()
    signature = request.headers.get('X-AURAS-Signature')
    webhook_secret = os.environ.get('AURAS_WEBHOOK_SECRET')

    # Verify signature
    if not verify_webhook_signature(payload, signature, webhook_secret):
        print('Invalid webhook signature!')
        abort(401, 'Unauthorized')

    # Process webhook
    print(f"Webhook verified: {payload['event_type']}")

    if payload['event_type'] == 'payment.completed':
        # Update order status
        payment_id = payload['data']['payment']['id']
        tx_hash = payload['data']['payment']['transaction_signature']
        # ... your logic here

    return 'OK', 200`}
                      copyLabel="webhook-verify-python"
                    >
{`import hmac
import hashlib
import json

def verify_webhook_signature(payload, signature, secret):
    # Compute expected signature
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        json.dumps(payload).encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    expected_header = f"sha256={expected_signature}"

    # Constant-time comparison
    return hmac.compare_digest(expected_header, signature)

# Usage in Flask/Django
from flask import Flask, request, abort

app = Flask(__name__)

@app.route('/api/webhooks', methods=['POST'])
def handle_webhook():
    payload = request.get_json()
    signature = request.headers.get('X-AURAS-Signature')
    webhook_secret = os.environ.get('AURAS_WEBHOOK_SECRET')

    # Verify signature
    if not verify_webhook_signature(payload, signature, webhook_secret):
        print('Invalid webhook signature!')
        abort(401, 'Unauthorized')

    # Process webhook
    print(f"Webhook verified: {payload['event_type']}")

    if payload['event_type'] == 'payment.completed':
        # Update order status
        payment_id = payload['data']['payment']['id']
        tx_hash = payload['data']['payment']['transaction_signature']
        # ... your logic here

    return 'OK', 200`}
                    </CodeBlock>
                  </div>

                  {/* Webhook Payload Example */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">📦 Webhook Payload Structure</h3>

                    <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3 mb-4 text-sm text-blue-200">
                      <strong>Note:</strong> Webhook payloads use <strong>snake_case</strong> field names (e.g. <code className="text-purple-400">transaction_signature</code>, <code className="text-purple-400">solana_pay_url</code>), unlike the REST API responses which return camelCase. The payment <code className="text-purple-400">id</code> in webhooks is the UUID, not the <code className="text-purple-400">publicId</code>.
                    </div>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3">payment.completed</h4>
                    <CodeBlock
                      language="json"
                      copyText={JSON.stringify({
                        event_type: "payment.completed",
                        event_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                        created_at: "2025-01-01T12:05:00.000Z",
                        data: {
                          payment: {
                            id: "5032daff-7f88-491f-b3c2-0a1234567890",
                            amount: 0.1,
                            currency: "SOL",
                            label: "Premium Plan",
                            message: "Thank you for your purchase",
                            status: "COMPLETED",
                            solana_pay_url: "solana:recipient?amount=0.1&label=...",
                            reference: "ref_xyz789",
                            transaction_signature: "5KqF8h9vN2mP3xT7...",
                            created_at: "2025-01-01T12:00:00.000Z",
                            completed_at: "2025-01-01T12:05:00.000Z"
                          },
                          transaction: {
                            signature: "5KqF8h9vN2mP3xT7...",
                            amount: 0.1,
                            confirmations: 1
                          },
                          user: {
                            id: "user-uuid-here",
                            email: "merchant@example.com"
                          }
                        }
                      }, null, 2)}
                      copyLabel="webhook-payload-completed"
                    >
{`{
  "event_type": "payment.completed",
  "event_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "created_at": "2025-01-01T12:05:00.000Z",
  "data": {
    "payment": {
      "id": "5032daff-7f88-491f-b3c2-0a1234567890",
      "amount": 0.1,
      "currency": "SOL",
      "label": "Premium Plan",
      "message": "Thank you for your purchase",
      "status": "COMPLETED",
      "solana_pay_url": "solana:recipient?amount=0.1&label=...",
      "reference": "ref_xyz789",
      "transaction_signature": "5KqF8h9vN2mP3xT7...",
      "created_at": "2025-01-01T12:00:00.000Z",
      "completed_at": "2025-01-01T12:05:00.000Z"
    },
    "transaction": {
      "signature": "5KqF8h9vN2mP3xT7...",
      "amount": 0.1,
      "confirmations": 1
    },
    "user": {
      "id": "user-uuid-here",
      "email": "merchant@example.com"
    }
  }
}`}
                    </CodeBlock>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3 mt-6">payment.failed</h4>
                    <CodeBlock language="json">
{`{
  "event_type": "payment.failed",
  "event_id": "b2c3d4e5-f6a7-8901-bcde-f01234567890",
  "created_at": "2025-01-01T12:10:00.000Z",
  "data": {
    "payment": {
      "id": "5032daff-7f88-491f-b3c2-0a1234567890",
      "amount": 0.1,
      "currency": "SOL",
      "label": "Premium Plan",
      "status": "FAILED",
      "reference": "ref_xyz789",
      "created_at": "2025-01-01T12:00:00.000Z",
      "failed_at": "2025-01-01T12:10:00.000Z"
    },
    "failure_reason": "Transaction not confirmed within expiry window",
    "user": {
      "id": "user-uuid-here",
      "email": "merchant@example.com"
    }
  }
}`}
                    </CodeBlock>

                    <h4 className="text-lg font-semibold text-cyan-400 mb-3 mt-6">payment.created / payment.expired</h4>
                    <p className="text-gray-400 text-sm mb-3">Same structure as above but with the respective <code className="text-purple-400">event_type</code> and payment fields. <code>payment.expired</code> includes an <code className="text-purple-400">expired_at</code> field instead of <code className="text-purple-400">completed_at</code>.</p>
                  </div>

                  {/* Best Practices */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">✅ Best Practices</h3>

                    <div className="space-y-3">
                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-white font-semibold mb-1">Always Verify Signatures</h4>
                            <p className="text-gray-300 text-sm">Use the signature verification examples above to ensure webhooks are authentic.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-white font-semibold mb-1">Respond Quickly</h4>
                            <p className="text-gray-300 text-sm">Return HTTP 200 within 5 seconds. Process long-running tasks asynchronously.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-white font-semibold mb-1">Handle Idempotency</h4>
                            <p className="text-gray-300 text-sm">Use <code className="text-purple-400">event_id</code> to prevent processing duplicate webhooks.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-white font-semibold mb-1">Use HTTPS</h4>
                            <p className="text-gray-300 text-sm">Use HTTPS webhook URLs in production. HTTP is accepted but strongly discouraged as payloads contain payment data.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-white font-semibold mb-1">Keep Secrets Secure</h4>
                            <p className="text-gray-300 text-sm">Store your webhook secret in environment variables, never in code or version control.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Retry Policy */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🔄 Retry Policy</h3>
                    <p className="text-gray-300 mb-4">
                      If your endpoint doesn't respond with HTTP 200, AURAS Pay will retry the webhook:
                    </p>
                    <ul className="space-y-2 text-gray-300">
                      <li className="flex items-start gap-2">
                        <span className="text-cyan-400 mt-1">•</span>
                        <span><strong className="text-white">Attempt 1:</strong> Immediate</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-cyan-400 mt-1">•</span>
                        <span><strong className="text-white">Attempt 2:</strong> After 1 second</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-cyan-400 mt-1">•</span>
                        <span><strong className="text-white">Attempt 3:</strong> After 2 seconds (final)</span>
                      </li>
                    </ul>
                  </div>

                  {/* Testing Webhooks */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🧪 Testing Webhooks</h3>

                    <p className="text-gray-300 mb-4">Use these tools to test your webhook endpoint:</p>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <h4 className="text-white font-semibold mb-2">webhook.site</h4>
                        <p className="text-gray-300 text-sm mb-3">Get a temporary webhook URL to inspect requests</p>
                        <a
                          href="https://webhook.site"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 text-sm"
                        >
                          webhook.site →
                        </a>
                      </div>

                      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                        <h4 className="text-white font-semibold mb-2">ngrok</h4>
                        <p className="text-gray-300 text-sm mb-3">Expose localhost to receive webhooks during development</p>
                        <a
                          href="https://ngrok.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 text-sm"
                        >
                          ngrok.com →
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Merchant Integration Section */}
            {activeSection === 'merchant-integration' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-blue-400" />
                  Merchant Integration Examples
                </h2>

                <div className="space-y-8">
                  {/* Iframe Implementation */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🖼️ Iframe Implementation</h3>
                    <p className="text-gray-300 mb-6">
                      Embed payment processing directly into your website without redirecting users away from your domain.
                    </p>

                    <h4 className="text-lg font-semibold text-blue-400 mb-3">Simple Iframe Embed</h4>
                    <CodeBlock 
                      language="html"
                      copyText={`<!DOCTYPE html>
<html>
<head>
    <title>Payment Checkout</title>
    <style>
        .payment-container {
            max-width: 400px;
            margin: 0 auto;
            padding: 20px;
            border-radius: 8px;
        }
        .payment-iframe {
            width: 100%;
            height: 500px;
            border: none;
            border-radius: 8px;
        }
    </style>
</head>
<body>
    <div class="payment-container">
        <h2>Complete Your Payment</h2>
        <iframe id="payment-iframe" class="payment-iframe" src="" style="display: none;"></iframe>
        <div id="loading">Preparing payment...</div>
    </div>

    <script>
        async function createPaymentIframe() {
            try {
                // Create payment via your backend
                const response = await fetch(window.location.origin + '/api/v1/payment-links', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ${apiKey || 'your-api-key'}'
                    },
                    body: JSON.stringify({
                        amount: 0.1,
                        currency: 'SOL',
                        label: 'Product Purchase',
                        message: 'Thank you for your order!'
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Create payment page URL for iframe
                    const paymentUrl = data.data.publicUrl;
                    
                    const iframe = document.getElementById('payment-iframe');
                    iframe.src = paymentUrl;
                    iframe.style.display = 'block';
                    document.getElementById('loading').style.display = 'none';
                    
                    // Listen for payment completion
                    window.addEventListener('message', function(event) {
                        if (event.data.type === 'PAYMENT_COMPLETED') {
                            window.location.href = '/success?payment=' + event.data.paymentId;
                        } else if (event.data.type === 'PAYMENT_FAILED') {
                            alert('Payment failed: ' + event.data.error);
                        }
                    });
                }
            } catch (error) {
                console.error('Failed to create payment:', error);
                document.getElementById('loading').textContent = 'Failed to load payment. Please try again.';
            }
        }
        
        // Initialize payment iframe
        createPaymentIframe();
    </script>
</body>
</html>`}
                      copyLabel="iframe-embed"
                    >
{`<!DOCTYPE html>
<html>
<head>
    <title>Payment Checkout</title>
    <style>
        .payment-container {
            max-width: 400px;
            margin: 0 auto;
            padding: 20px;
            border-radius: 8px;
        }
        .payment-iframe {
            width: 100%;
            height: 500px;
            border: none;
            border-radius: 8px;
        }
    </style>
</head>
<body>
    <div class="payment-container">
        <h2>Complete Your Payment</h2>
        <iframe id="payment-iframe" class="payment-iframe" 
                src="" style="display: none;"></iframe>
        <div id="loading">Preparing payment...</div>
    </div>

    <script>
        async function createPaymentIframe() {
            try {
                // Create payment via your backend
                const response = await fetch(window.location.origin + '/api/v1/payment-links', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ${apiKey || 'your-api-key'}'
                    },
                    body: JSON.stringify({
                        amount: 0.1,
                        currency: 'SOL',
                        label: 'Product Purchase',
                        message: 'Thank you for your order!'
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Create payment page URL for iframe
                    const paymentUrl = data.data.publicUrl;
                    
                    const iframe = document.getElementById('payment-iframe');
                    iframe.src = paymentUrl;
                    iframe.style.display = 'block';
                    document.getElementById('loading').style.display = 'none';
                    
                    // Listen for payment completion
                    window.addEventListener('message', function(event) {
                        if (event.data.type === 'PAYMENT_COMPLETED') {
                            window.location.href = '/success?payment=' + event.data.paymentId;
                        } else if (event.data.type === 'PAYMENT_FAILED') {
                            alert('Payment failed: ' + event.data.error);
                        }
                    });
                }
            } catch (error) {
                console.error('Failed to create payment:', error);
                document.getElementById('loading').textContent = 'Failed to load payment. Please try again.';
            }
        }
        
        // Initialize payment iframe
        createPaymentIframe();
    </script>
</body>
</html>`}
                    </CodeBlock>
                  </div>

                  {/* React Component */}
                  <div>
                    <h4 className="text-lg font-semibold text-blue-400 mb-3">React Payment Component</h4>
                    <CodeBlock 
                      language="jsx"
                      copyText={`import React, { useState, useEffect } from 'react';

const PaymentIframe = ({ amount, currency = 'SOL', label, onSuccess, onError }) => {
    const [loading, setLoading] = useState(true);
    const [paymentUrl, setPaymentUrl] = useState('');

    useEffect(() => {
        createPayment();
    }, [amount, currency, label]);

    const createPayment = async () => {
        try {
            const response = await fetch('/api/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': \`Bearer \${process.env.REACT_APP_API_KEY}\`
                },
                body: JSON.stringify({ 
                    amount, 
                    currency, 
                    label,
                    webhookUrl: window.location.origin + '/api/webhook'
                })
            });
            
            const data = await response.json();
            if (data.success) {
                setPaymentUrl(data.data.publicUrl);
                setLoading(false);
                
                // Listen for messages from iframe
                const handleMessage = (event) => {
                    if (event.data.type === 'PAYMENT_COMPLETED') {
                        onSuccess?.(event.data.paymentId);
                    } else if (event.data.type === 'PAYMENT_FAILED') {
                        onError?.(event.data.error);
                    }
                };
                
                window.addEventListener('message', handleMessage);
                return () => window.removeEventListener('message', handleMessage);
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Payment creation failed:', error);
            onError?.(error.message);
        }
    };

    return (
        <div className="payment-iframe-container">
            {loading ? (
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    <p className="mt-4">Preparing payment...</p>
                </div>
            ) : (
                <iframe
                    src={paymentUrl}
                    className="w-full h-96 border-0 rounded-lg"
                    title="Payment Checkout"
                />
            )}
        </div>
    );
};

// Usage
const CheckoutPage = () => (
    <PaymentIframe
        amount={0.1}
        currency="SOL"
        label="Premium Subscription"
        onSuccess={(paymentId) => window.location.href = \`/success?payment=\${paymentId}\`}
        onError={(error) => alert('Payment failed: ' + error)}
    />
);`}
                      copyLabel="react-component"
                    >
{`import React, { useState, useEffect } from 'react';

const PaymentIframe = ({ amount, currency = 'SOL', label, onSuccess, onError }) => {
    const [loading, setLoading] = useState(true);
    const [paymentUrl, setPaymentUrl] = useState('');

    useEffect(() => {
        createPayment();
    }, [amount, currency, label]);

    const createPayment = async () => {
        try {
            const response = await fetch('/api/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': \`Bearer \${process.env.REACT_APP_API_KEY}\`
                },
                body: JSON.stringify({ 
                    amount, 
                    currency, 
                    label,
                    webhookUrl: window.location.origin + '/api/webhook'
                })
            });
            
            const data = await response.json();
            if (data.success) {
                setPaymentUrl(data.data.publicUrl);
                setLoading(false);
                
                // Listen for messages from iframe
                const handleMessage = (event) => {
                    if (event.data.type === 'PAYMENT_COMPLETED') {
                        onSuccess?.(event.data.paymentId);
                    } else if (event.data.type === 'PAYMENT_FAILED') {
                        onError?.(event.data.error);
                    }
                };
                
                window.addEventListener('message', handleMessage);
                return () => window.removeEventListener('message', handleMessage);
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Payment creation failed:', error);
            onError?.(error.message);
        }
    };

    return (
        <div className="payment-iframe-container">
            {loading ? (
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    <p className="mt-4">Preparing payment...</p>
                </div>
            ) : (
                <iframe
                    src={paymentUrl}
                    className="w-full h-96 border-0 rounded-lg"
                    title="Payment Checkout"
                />
            )}
        </div>
    );
};

// Usage
const CheckoutPage = () => (
    <PaymentIframe
        amount={0.1}
        currency="SOL"
        label="Premium Subscription"
        onSuccess={(paymentId) => window.location.href = \`/success?payment=\${paymentId}\`}
        onError={(error) => alert('Payment failed: ' + error)}
    />
);`}
                    </CodeBlock>
                  </div>

                  {/* E-commerce Integration */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🛒 E-commerce Platform Integration</h3>
                    
                    <h4 className="text-lg font-semibold text-green-400 mb-3">WooCommerce Plugin (PHP)</h4>
                    <CodeBlock 
                      language="php"
                      copyText={`<?php
// AURAS Pay WooCommerce Gateway
class WC_Auras_Pay_Gateway extends WC_Payment_Gateway {
    
    public function __construct() {
        $this->id = 'auras_pay';
        $this->method_title = 'AURAS Pay';
        $this->method_description = 'Accept Solana payments via AURAS Pay';
        
        $this->init_form_fields();
        $this->init_settings();
        
        $this->title = $this->get_option('title');
        $this->api_key = $this->get_option('api_key');
        
        add_action('woocommerce_update_options_payment_gateways_' . $this->id, array($this, 'process_admin_options'));
    }
    
    public function process_payment($order_id) {
        $order = wc_get_order($order_id);
        
        // Create AURAS Pay payment
        $payment_data = array(
            'amount' => $order->get_total(),
            'currency' => 'SOL',
            'label' => 'Order #' . $order->get_order_number(),
            'webhookUrl' => home_url('/wc-api/auras_pay_webhook/')
        );
        
        $response = wp_remote_post(get_option('auras_pay_api_url', 'https://your-domain.com') . '/api/v1/payment-links', array(
            'headers' => array(
                'Authorization' => 'Bearer ' . $this->api_key,
                'Content-Type' => 'application/json',
            ),
            'body' => json_encode($payment_data),
        ));
        
        $body = json_decode(wp_remote_retrieve_body($response), true);
        
        if ($body['success']) {
            // Store payment ID in order meta
            $order->update_meta_data('_auras_pay_payment_id', $body['data']['id']);
            $order->save();

            // Redirect to payment page
            return array(
                'result' => 'success',
                'redirect' => add_query_arg('auras_payment_id', $body['data']['id'], $order->get_checkout_payment_url(true))
            );
        } else {
            wc_add_notice('Payment error: ' . ($body['error'] ?? 'Payment creation failed'), 'error');
            return array('result' => 'failure');
        }
    }
}
?>`}
                      copyLabel="woocommerce-plugin"
                    >
{`<?php
// AURAS Pay WooCommerce Gateway
class WC_Auras_Pay_Gateway extends WC_Payment_Gateway {
    
    public function __construct() {
        $this->id = 'auras_pay';
        $this->method_title = 'AURAS Pay';
        $this->method_description = 'Accept Solana payments via AURAS Pay';
        
        $this->init_form_fields();
        $this->init_settings();
        
        $this->title = $this->get_option('title');
        $this->api_key = $this->get_option('api_key');
    }
    
    public function process_payment($order_id) {
        $order = wc_get_order($order_id);
        
        // Create AURAS Pay payment
        $payment_data = array(
            'amount' => $order->get_total(),
            'currency' => 'SOL',
            'label' => 'Order #' . $order->get_order_number(),
            'webhookUrl' => home_url('/wc-api/auras_pay_webhook/')
        );
        
        $response = wp_remote_post(get_option('auras_pay_api_url', 'https://your-domain.com') . '/api/v1/payment-links', array(
            'headers' => array(
                'Authorization' => 'Bearer ' . $this->api_key,
                'Content-Type' => 'application/json',
            ),
            'body' => json_encode($payment_data),
        ));
        
        $body = json_decode(wp_remote_retrieve_body($response), true);
        
        if ($body['success']) {
            // Store payment ID in order meta
            $order->update_meta_data('_auras_pay_payment_id', $body['data']['id']);
            $order->save();

            // Redirect to payment page
            return array(
                'result' => 'success',
                'redirect' => add_query_arg('auras_payment_id', $body['data']['id'], $order->get_checkout_payment_url(true))
            );
        } else {
            wc_add_notice('Payment error: ' . ($body['error'] ?? 'Payment creation failed'), 'error');
            return array('result' => 'failure');
        }
    }
}
?>`}
                    </CodeBlock>
                  </div>

                  {/* Backend Proxy Implementation */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🔒 Backend Proxy Implementation</h3>
                    <p className="text-gray-300 mb-4">
                      For maximum security, create backend endpoints that proxy requests to AURAS Pay API. This keeps your API key secure on the server.
                    </p>
                    
                    <h4 className="text-lg font-semibold text-yellow-400 mb-3">Node.js/Express Backend</h4>
                    <CodeBlock 
                      language="javascript"
                      copyText={`// backend/routes/payments.js
const express = require('express');
const axios = require('axios');
const router = express.Router();

const AURAS_API_KEY = process.env.AURAS_API_KEY; // Your API key: ${apiKey || 'your-api-key'}
const AURAS_API_URL = process.env.AURAS_API_URL || window.location.origin + '/api';

// Create payment endpoint
router.post('/create-payment', async (req, res) => {
    try {
        const { amount, currency = 'SOL', label, message } = req.body;
        
        // Validate input
        if (!amount || !label) {
            return res.status(400).json({
                success: false,
                error: 'Amount and label are required'
            });
        }
        
        // Create payment with AURAS Pay
        const response = await axios.post(AURAS_API_URL + '/v1/payment-links', {
            amount,
            currency,
            label,
            message,
            webhookUrl: process.env.APP_URL + '/api/webhook/payment'
        }, {
            headers: {
                'Authorization': \`Bearer \${AURAS_API_KEY}\`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            // Store payment in your database if needed
            // await savePaymentToDb(response.data.data.payment);
            
            res.json({
                success: true,
                data: response.data.data
            });
        } else {
            res.status(400).json({
                success: false,
                error: response.data.error
            });
        }
    } catch (error) {
        console.error('Payment creation failed:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create payment'
        });
    }
});

// Get payment status endpoint
router.get('/payment-status/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;
        
        const response = await axios.get(\`\${AURAS_API_URL}/v1/payment-links/\${paymentId}\`, {
            headers: {
                'Authorization': \`Bearer \${AURAS_API_KEY}\`
            }
        });
        
        if (response.data.success) {
            res.json({
                success: true,
                data: {
                    status: response.data.data.status,
                    transactionSignature: response.data.data.transactionSignature,
                    verifiedAt: response.data.data.verifiedAt
                }
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'Payment not found'
            });
        }
    } catch (error) {
        console.error('Payment status check failed:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get payment status'
        });
    }
});

// Webhook handler
router.post('/webhook/payment', express.raw({type: 'application/json'}), (req, res) => {
    try {
        // Parse webhook payload
        const payload = JSON.parse(req.body);
        const { event_type, data } = payload;
        
        // Process webhook based on event type
        switch (event_type) {
            case 'payment.completed':
                handlePaymentCompleted(data.payment);
                break;
            case 'payment.failed':
                handlePaymentFailed(data.payment);
                break;
            case 'payment.expired':
                handlePaymentExpired(data.payment);
                break;
        }
        
        res.status(200).send('OK');
    } catch (error) {
        console.error('Webhook processing failed:', error);
        res.status(500).send('Error');
    }
});

async function handlePaymentCompleted(payment) {
    console.log('Payment completed:', payment.id);
    // Update order status in your database
    // Send confirmation email
    // Grant access to product/service
}

async function handlePaymentFailed(payment) {
    console.log('Payment failed:', payment.id);
    // Update order status
    // Send failure notification
}

async function handlePaymentExpired(payment) {
    console.log('Payment expired:', payment.id);
    // Clean up expired payment
    // Send expiration notification
}

module.exports = router;`}
                      copyLabel="backend-proxy"
                    >
{`// backend/routes/payments.js
const express = require('express');
const axios = require('axios');
const router = express.Router();

const AURAS_API_KEY = process.env.AURAS_API_KEY; // Your API key: ${apiKey || 'your-api-key'}
const AURAS_API_URL = process.env.AURAS_API_URL || window.location.origin + '/api';

// Create payment endpoint
router.post('/create-payment', async (req, res) => {
    try {
        const { amount, currency = 'SOL', label, message } = req.body;
        
        // Validate input
        if (!amount || !label) {
            return res.status(400).json({
                success: false,
                error: 'Amount and label are required'
            });
        }
        
        // Create payment with AURAS Pay
        const response = await axios.post(AURAS_API_URL + '/v1/payment-links', {
            amount,
            currency,
            label,
            message,
            webhookUrl: process.env.APP_URL + '/api/webhook/payment'
        }, {
            headers: {
                'Authorization': \`Bearer \${AURAS_API_KEY}\`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            res.json({
                success: true,
                data: response.data.data
            });
        } else {
            res.status(400).json({
                success: false,
                error: response.data.error
            });
        }
    } catch (error) {
        console.error('Payment creation failed:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create payment'
        });
    }
});

// Get payment status endpoint
router.get('/payment-status/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;
        
        const response = await axios.get(\`\${AURAS_API_URL}/v1/payment-links/\${paymentId}\`, {
            headers: {
                'Authorization': \`Bearer \${AURAS_API_KEY}\`
            }
        });
        
        if (response.data.success) {
            res.json({
                success: true,
                data: {
                    status: response.data.data.status,
                    transactionSignature: response.data.data.transactionSignature,
                    verifiedAt: response.data.data.verifiedAt
                }
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'Payment not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to get payment status'
        });
    }
});

// Webhook handler
router.post('/webhook/payment', express.raw({type: 'application/json'}), (req, res) => {
    try {
        const payload = JSON.parse(req.body);
        const { event_type, data } = payload;
        
        switch (event_type) {
            case 'payment.completed':
                console.log('Payment completed:', data.payment.id);
                // Process successful payment
                break;
            case 'payment.failed':
                console.log('Payment failed:', data.payment.id);
                // Handle failed payment
                break;
        }
        
        res.status(200).send('OK');
    } catch (error) {
        res.status(500).send('Error');
    }
});

module.exports = router;`}
                    </CodeBlock>
                  </div>

                  {/* Quick Integration Script */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">⚡ Quick Integration Script</h3>
                    <p className="text-gray-300 mb-4">
                      Add AURAS Pay to any website with this single script. Perfect for landing pages or simple checkout forms.
                    </p>
                    
                    <CodeBlock 
                      language="html"
                      copyText={`<!-- Add this script to any webpage -->
<script src="https://unpkg.com/axios/dist/axios.min.js"></script>
<script>
class AurasPayQuick {
    constructor(config) {
        this.apiKey = config.apiKey;
        this.apiUrl = config.apiUrl || '${window.location.origin}/api';
        this.onSuccess = config.onSuccess || (() => {});
        this.onError = config.onError || ((error) => alert('Payment failed: ' + error));
    }

    createPaymentButton(elementId, paymentData) {
        const button = document.getElementById(elementId);
        button.addEventListener('click', () => {
            this.initiatePayment(paymentData);
        });
    }

    async initiatePayment(paymentData) {
        try {
            const response = await axios.post(this.apiUrl + '/v1/payment-links', paymentData, {
                headers: {
                    'Authorization': 'Bearer ' + this.apiKey,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                this.showPaymentModal(response.data.data.payment);
            } else {
                throw new Error(response.data.error);
            }
        } catch (error) {
            this.onError(error.message);
        }
    }

    showPaymentModal(payment) {
        const modalHtml = \`
            <div id="aurasPayModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center;">
                <div style="background: white; padding: 30px; border-radius: 10px; text-align: center; max-width: 400px; position: relative;">
                    <button onclick="document.getElementById('aurasPayModal').remove()" style="position: absolute; top: 10px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
                    <h3>Complete Payment</h3>
                    <p><strong>\${payment.amount} \${payment.currency}</strong></p>
                    <p>\${payment.label}</p>
                    <img src="\${payment.qrCodeData}" style="max-width: 250px; margin: 20px 0;">
                    <p>Scan with your Solana wallet</p>
                    <a href="\${payment.solanaPayUrl}" style="background: #9945ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">Open Wallet</a>
                    <div id="aurasPayStatus">
                        <p style="color: orange;">⏳ Waiting for payment...</p>
                    </div>
                </div>
            </div>
        \`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        this.pollPaymentStatus(payment.id);
    }

    async pollPaymentStatus(paymentId) {
        const pollInterval = setInterval(async () => {
            try {
                const response = await axios.get(this.apiUrl + '/v1/payment-links/' + paymentId);
                
                if (response.data.success) {
                    const status = response.data.data.status.toLowerCase();
                    const statusElement = document.getElementById('aurasPayStatus');
                    
                    if (status === 'completed') {
                        clearInterval(pollInterval);
                        statusElement.innerHTML = '<p style="color: green;">✅ Payment completed!</p>';
                        setTimeout(() => {
                            document.getElementById('aurasPayModal').remove();
                            this.onSuccess(paymentId);
                        }, 2000);
                    } else if (status === 'failed' || status === 'expired') {
                        clearInterval(pollInterval);
                        statusElement.innerHTML = '<p style="color: red;">❌ Payment failed</p>';
                        this.onError('Payment failed or expired');
                    }
                }
            } catch (error) {
                console.error('Status check failed:', error);
            }
        }, 3000);

        // Stop polling after 10 minutes
        setTimeout(() => clearInterval(pollInterval), 600000);
    }
}

// Usage example with your API key:
const aurasPayQuick = new AurasPayQuick({
    apiKey: '${apiKey || 'your-api-key'}',
    onSuccess: (paymentId) => {
        console.log('Payment successful:', paymentId);
        window.location.href = '/success?payment=' + paymentId;
    },
    onError: (error) => alert('Payment failed: ' + error)
});

// Create payment button
aurasPayQuick.createPaymentButton('payButton', {
    amount: 0.1,
    currency: 'SOL',
    label: 'Product Purchase',
    message: 'Thank you for your order!'
});
</script>

<!-- HTML Usage -->
<button id="payButton" style="background: #9945ff; color: white; padding: 12px 24px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">
    Pay with AURAS Pay
</button>`}
                      copyLabel="quick-script"
                    >
{`<!-- Add this script to any webpage -->
<script src="https://unpkg.com/axios/dist/axios.min.js"></script>
<script>
class AurasPayQuick {
    constructor(config) {
        this.apiKey = config.apiKey;
        this.apiUrl = config.apiUrl || '${window.location.origin}/api';
        this.onSuccess = config.onSuccess || (() => {});
        this.onError = config.onError || ((error) => alert('Payment failed: ' + error));
    }

    createPaymentButton(elementId, paymentData) {
        const button = document.getElementById(elementId);
        button.addEventListener('click', () => {
            this.initiatePayment(paymentData);
        });
    }

    async initiatePayment(paymentData) {
        try {
            const response = await axios.post(this.apiUrl + '/v1/payment-links', paymentData, {
                headers: {
                    'Authorization': 'Bearer ' + this.apiKey,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                this.showPaymentModal(response.data.data.payment);
            } else {
                throw new Error(response.data.error);
            }
        } catch (error) {
            this.onError(error.message);
        }
    }

    showPaymentModal(payment) {
        const modalHtml = \`
            <div id="aurasPayModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center;">
                <div style="background: white; padding: 30px; border-radius: 10px; text-align: center; max-width: 400px; position: relative;">
                    <button onclick="document.getElementById('aurasPayModal').remove()" style="position: absolute; top: 10px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
                    <h3>Complete Payment</h3>
                    <p><strong>\${payment.amount} \${payment.currency}</strong></p>
                    <p>\${payment.label}</p>
                    <img src="\${payment.qrCodeData}" style="max-width: 250px; margin: 20px 0;">
                    <p>Scan with your Solana wallet</p>
                    <a href="\${payment.solanaPayUrl}" style="background: #9945ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">Open Wallet</a>
                    <div id="aurasPayStatus">
                        <p style="color: orange;">⏳ Waiting for payment...</p>
                    </div>
                </div>
            </div>
        \`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        this.pollPaymentStatus(payment.id);
    }

    async pollPaymentStatus(paymentId) {
        const pollInterval = setInterval(async () => {
            try {
                const response = await axios.get(this.apiUrl + '/v1/payment-links/' + paymentId);
                
                if (response.data.success) {
                    const status = response.data.data.status.toLowerCase();
                    const statusElement = document.getElementById('aurasPayStatus');
                    
                    if (status === 'completed') {
                        clearInterval(pollInterval);
                        statusElement.innerHTML = '<p style="color: green;">✅ Payment completed!</p>';
                        setTimeout(() => {
                            document.getElementById('aurasPayModal').remove();
                            this.onSuccess(paymentId);
                        }, 2000);
                    } else if (status === 'failed' || status === 'expired') {
                        clearInterval(pollInterval);
                        statusElement.innerHTML = '<p style="color: red;">❌ Payment failed</p>';
                        this.onError('Payment failed or expired');
                    }
                }
            } catch (error) {
                console.error('Status check failed:', error);
            }
        }, 3000);

        // Stop polling after 10 minutes
        setTimeout(() => clearInterval(pollInterval), 600000);
    }
}

// Usage example with your API key:
const aurasPayQuick = new AurasPayQuick({
    apiKey: '${apiKey || 'your-api-key'}',
    onSuccess: (paymentId) => {
        console.log('Payment successful:', paymentId);
        window.location.href = '/success?payment=' + paymentId;
    },
    onError: (error) => alert('Payment failed: ' + error)
});

// Create payment button
aurasPayQuick.createPaymentButton('payButton', {
    amount: 0.1,
    currency: 'SOL',
    label: 'Product Purchase',
    message: 'Thank you for your order!'
});
</script>

<!-- HTML Usage -->
<button id="payButton" style="background: #9945ff; color: white; padding: 12px 24px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">
    Pay with AURAS Pay
</button>`}
                    </CodeBlock>
                  </div>

                  {/* Implementation Guide */}
                  <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30">
                    <h4 className="text-blue-400 font-medium mb-3">🚀 Implementation Guide</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-white font-medium mb-2">E-commerce Platforms</h5>
                        <div className="space-y-2 text-gray-300 text-sm">
                          <div>• WooCommerce: Use PHP plugin code</div>
                          <div>• Shopify: Implement webhook integration</div>
                          <div>• Magento: Adapt PHP examples</div>
                          <div>• Custom: Use React/Vue components</div>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-white font-medium mb-2">SaaS Applications</h5>
                        <div className="space-y-2 text-gray-300 text-sm">
                          <div>• Subscription billing with webhooks</div>
                          <div>• Usage-based billing</div>
                          <div>• One-time purchases</div>
                          <div>• API integration examples</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Domain Configuration */}
                  <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30">
                    <h4 className="text-green-400 font-medium mb-3">🌐 Domain Configuration</h4>
                    <div className="space-y-4 text-gray-300">
                      <div>
                        <h5 className="text-white font-medium mb-2">✅ The code examples above use dynamic URLs that automatically work on any domain:</h5>
                        <div className="bg-gray-800 rounded-lg p-3 font-mono text-sm">
                          <div className="text-green-400">// ✅ Dynamic - works on any domain</div>
                          <div className="text-blue-400">window.location.origin + '/api/v1/payment-links'</div>
                          <div className="text-gray-500 mt-2">// On localhost: http://localhost:5174/api/v1/payment-links</div>
                          <div className="text-gray-500">// On production: https://yourdomain.com/api/v1/payment-links</div>
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="text-white font-medium mb-2">Environment Variables for Backend:</h5>
                        <div className="bg-gray-800 rounded-lg p-3 font-mono text-sm">
                          <div className="text-blue-400"># .env file</div>
                          <div className="text-green-400">AURAS_API_KEY=${apiKey || 'your-api-key'}</div>
                          <div className="text-green-400">AURAS_API_URL=https://yourdomain.com/api</div>
                          <div className="text-green-400">APP_URL=https://yourdomain.com</div>
                        </div>
                      </div>

                      <div>
                        <h5 className="text-white font-medium mb-2">Deployment Checklist:</h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span>Copy any code example - URLs are already dynamic</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span>Update environment variables with your domain</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span>Replace API key with your actual key</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span>Test on staging before production</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* WebView Integration Section */}
            {activeSection === 'webview-integration' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-purple-400" />
                  WebView Integration Guide
                </h2>

                <div className="space-y-8">
                  {/* Overview */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">📱 WebView Integration Overview</h3>
                    <p className="text-gray-300 mb-6">
                      AURAS Pay supports seamless WebView integration for mobile applications. Load payment pages in WebViews 
                      and communicate with your native app using postMessage bridges.
                    </p>
                  </div>

                  {/* Payment Page Preview */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">👀 How Payment Page Looks After Integration</h3>
                    <p className="text-gray-300 mb-6">
                      Here's exactly how your users will see the payment interface when loaded in a WebView:
                    </p>
                    
                    <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30 mb-6">
                      <h4 className="text-blue-400 font-medium mb-4">🖥️ Desktop/Tablet View</h4>
                      <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
                        <div className="bg-white rounded-lg p-6 max-w-md mx-auto">
                          <div className="text-center mb-6">
                            <div className="flex items-center justify-center mb-4">
                              <div className="h-12 flex items-center">
                                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 rounded-lg flex items-center justify-center shadow-lg">
                                  <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
                                    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
                                  </svg>
                                </div>
                                <div className="ml-3 text-left">
                                  <div className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">AURAS</div>
                                  <div className="text-sm text-gray-500 -mt-1 font-medium">Pay</div>
                                </div>
                              </div>
                            </div>
                            <h2 className="text-2xl font-bold text-cyan-300 mb-2">Complete Your Payment</h2>
                            <p className="text-gray-600">Coffee Purchase - $5.00</p>
                          </div>
                          
                          <div className="space-y-4">
                            <div className="bg-gray-50 rounded-lg p-4">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-gray-700 font-medium">Amount:</span>
                                <span className="text-cyan-300 font-bold">0.1 SOL</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700 font-medium">Network:</span>
                                <span className="text-purple-600 font-medium">Solana</span>
                              </div>
                            </div>
                            
                            <div className="text-center">
                              <div className="w-32 h-32 bg-gray-200 rounded-lg mx-auto mb-4 flex items-center justify-center">
                                <div className="grid grid-cols-8 gap-1">
                                  {Array.from({length: 64}).map((_, i) => (
                                    <div key={i} className={`w-1 h-1 ${Math.random() > 0.5 ? 'bg-gray-800' : 'bg-gray-300'} rounded-sm`}></div>
                                  ))}
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 mb-4">Scan with your Solana wallet</p>
                            </div>
                            
                            <button className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-opacity">
                              Open Wallet App
                            </button>
                            
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Payment expires in 10:00</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30 mb-6">
                      <h4 className="text-green-400 font-medium mb-4">📱 Mobile WebView</h4>
                      <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
                        <div className="bg-black rounded-2xl p-2 max-w-xs mx-auto">
                          <div className="bg-white rounded-xl p-4">
                            <div className="text-center mb-4">
                              <div className="flex items-center justify-center mb-3">
                                <div className="h-8 flex items-center">
                                  <div className="w-8 h-8 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 rounded flex items-center justify-center shadow-md">
                                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                                      <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
                                      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
                                    </svg>
                                  </div>
                                  <div className="ml-2 text-left">
                                    <div className="text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">AURAS</div>
                                    <div className="text-xs text-gray-500 -mt-0.5 font-medium">Pay</div>
                                  </div>
                                </div>
                              </div>
                              <h3 className="text-lg font-bold text-cyan-300 mb-1">Payment</h3>
                              <p className="text-sm text-gray-600">Coffee Purchase</p>
                            </div>
                            
                            <div className="bg-gray-50 rounded-lg p-3 mb-4">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-700">Amount:</span>
                                <span className="font-bold">0.1 SOL</span>
                              </div>
                            </div>
                            
                            <div className="text-center mb-4">
                              <div className="w-24 h-24 bg-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                <div className="grid grid-cols-6 gap-px">
                                  {Array.from({length: 36}).map((_, i) => (
                                    <div key={i} className={`w-1 h-1 ${Math.random() > 0.5 ? 'bg-gray-800' : 'bg-gray-300'} rounded-sm`}></div>
                                  ))}
                                </div>
                              </div>
                              <p className="text-xs text-gray-600">Scan QR Code</p>
                            </div>
                            
                            <button className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-2 px-3 rounded-lg text-sm font-medium">
                              Open Wallet
                            </button>
                            
                            <p className="text-xs text-gray-500 text-center mt-2">Expires in 10:00</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 rounded-lg p-6 border border-yellow-500/30">
                      <h4 className="text-yellow-400 font-medium mb-4">✨ Interactive Features</h4>
                      <div className="grid md:grid-cols-2 gap-4 text-gray-300 text-sm">
                        <div>
                          <h5 className="text-white font-medium mb-2">User Interactions:</h5>
                          <div className="space-y-1">
                            <div>• QR code automatically generated</div>
                            <div>• "Open Wallet" button for mobile</div>
                            <div>• Real-time payment status updates</div>
                            <div>• Countdown timer for expiration</div>
                          </div>
                        </div>
                        <div>
                          <h5 className="text-white font-medium mb-2">WebView Communication:</h5>
                          <div className="space-y-1">
                            <div>• Payment completion → postMessage</div>
                            <div>• Error handling → postMessage</div>
                            <div>• Status updates → real-time</div>
                            <div>• Auto-close on success</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
                      <h4 className="text-white font-medium mb-3">🔄 Payment Flow States</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 bg-blue-600/20 rounded-lg border border-blue-500/30">
                          <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                          <div>
                            <div className="text-blue-400 font-medium">Loading State</div>
                            <div className="text-gray-300 text-sm">Creating payment and generating QR code...</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-purple-600/20 rounded-lg border border-purple-500/30">
                          <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                          <div>
                            <div className="text-purple-400 font-medium">Waiting for Payment</div>
                            <div className="text-gray-300 text-sm">QR code displayed, waiting for user to scan and pay</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-green-600/20 rounded-lg border border-green-500/30">
                          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                          <div>
                            <div className="text-green-400 font-medium">Payment Completed</div>
                            <div className="text-gray-300 text-sm">Success message shown, postMessage sent to parent app</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-red-600/20 rounded-lg border border-red-500/30">
                          <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                          <div>
                            <div className="text-red-400 font-medium">Payment Failed/Expired</div>
                            <div className="text-gray-300 text-sm">Error message displayed, retry option available</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* React Native WebView */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">⚛️ React Native WebView</h3>
                    <CodeBlock 
                      language="jsx"
                      copyText={`import React, { useRef, useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, Alert } from 'react-native';

const AurasPayWebView = ({ amount, currency = 'SOL', label, onPaymentComplete, onPaymentError }) => {
  const webViewRef = useRef(null);
  const [paymentUrl, setPaymentUrl] = useState('');

  // Create payment and get WebView URL
  const createPayment = async () => {
    try {
      const response = await fetch('https://your-api.com/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency, label })
      });
      
      const data = await response.json();
      if (data.success) {
        setPaymentUrl(\`https://your-domain.com/payment/\${data.payment.id}\`);
      }
    } catch (error) {
      onPaymentError?.(error.message);
    }
  };

  // Handle messages from WebView
  const handleMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'PAYMENT_COMPLETED') {
        onPaymentComplete?.(message.paymentId);
      } else if (message.type === 'PAYMENT_FAILED') {
        onPaymentError?.(message.error);
      }
    } catch (error) {
      console.error('Message parsing error:', error);
    }
  };

  React.useEffect(() => {
    createPayment();
  }, []);

  if (!paymentUrl) {
    return <View style={{ flex: 1, justifyContent: 'center' }} />;
  }

  return (
    <WebView
      ref={webViewRef}
      source={{ uri: paymentUrl }}
      onMessage={handleMessage}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      startInLoadingState={true}
      style={{ flex: 1 }}
    />
  );
};

export default AurasPayWebView;`}
                      copyLabel="react-native-webview"
                    >
{`import React, { useRef, useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, Alert } from 'react-native';

const AurasPayWebView = ({ amount, currency = 'SOL', label, onPaymentComplete, onPaymentError }) => {
  const webViewRef = useRef(null);
  const [paymentUrl, setPaymentUrl] = useState('');

  // Create payment and get WebView URL
  const createPayment = async () => {
    try {
      const response = await fetch('https://your-api.com/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency, label })
      });
      
      const data = await response.json();
      if (data.success) {
        setPaymentUrl(\`https://your-domain.com/payment/\${data.payment.id}\`);
      }
    } catch (error) {
      onPaymentError?.(error.message);
    }
  };

  // Handle messages from WebView
  const handleMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'PAYMENT_COMPLETED') {
        onPaymentComplete?.(message.paymentId);
      } else if (message.type === 'PAYMENT_FAILED') {
        onPaymentError?.(message.error);
      }
    } catch (error) {
      console.error('Message parsing error:', error);
    }
  };

  React.useEffect(() => {
    createPayment();
  }, []);

  if (!paymentUrl) {
    return <View style={{ flex: 1, justifyContent: 'center' }} />;
  }

  return (
    <WebView
      ref={webViewRef}
      source={{ uri: paymentUrl }}
      onMessage={handleMessage}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      startInLoadingState={true}
      style={{ flex: 1 }}
    />
  );
};

export default AurasPayWebView;`}
                    </CodeBlock>
                  </div>

                  {/* Flutter WebView */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🐦 Flutter WebView</h3>
                    <CodeBlock 
                      language="dart"
                      copyText={`import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class AurasPayWebView extends StatefulWidget {
  final double amount;
  final String currency;
  final String label;
  final Function(String)? onPaymentComplete;
  final Function(String)? onPaymentError;

  const AurasPayWebView({
    Key? key,
    required this.amount,
    this.currency = 'SOL',
    required this.label,
    this.onPaymentComplete,
    this.onPaymentError,
  }) : super(key: key);

  @override
  _AurasPayWebViewState createState() => _AurasPayWebViewState();
}

class _AurasPayWebViewState extends State<AurasPayWebView> {
  late WebViewController _controller;
  String? paymentUrl;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _createPayment();
  }

  Future<void> _createPayment() async {
    try {
      final response = await http.post(
        Uri.parse('https://your-api.com/create-payment'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'amount': widget.amount,
          'currency': widget.currency,
          'label': widget.label,
        }),
      );

      final data = jsonDecode(response.body);
      if (data['success']) {
        setState(() {
          paymentUrl = data['data']['publicUrl']; // use publicUrl returned by AURAS API
          isLoading = false;
        });
      }
    } catch (error) {
      widget.onPaymentError?.call(error.toString());
    }
  }

  void _handleMessage(String message) {
    try {
      final data = jsonDecode(message);
      
      if (data['type'] == 'PAYMENT_COMPLETED') {
        widget.onPaymentComplete?.call(data['paymentId']);
      } else if (data['type'] == 'PAYMENT_FAILED') {
        widget.onPaymentError?.call(data['error']);
      }
    } catch (error) {
      print('Message parsing error: \$error');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading || paymentUrl == null) {
      return const Center(child: CircularProgressIndicator());
    }

    return WebView(
      initialUrl: paymentUrl!,
      javascriptMode: JavascriptMode.unrestricted,
      onWebViewCreated: (WebViewController webViewController) {
        _controller = webViewController;
      },
      javascriptChannels: {
        JavascriptChannel(
          name: 'AurasPay',
          onMessageReceived: (JavascriptMessage message) {
            _handleMessage(message.message);
          },
        ),
      },
    );
  }
}`}
                      copyLabel="flutter-webview"
                    >
{`import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class AurasPayWebView extends StatefulWidget {
  final double amount;
  final String currency;
  final String label;
  final Function(String)? onPaymentComplete;
  final Function(String)? onPaymentError;

  const AurasPayWebView({
    Key? key,
    required this.amount,
    this.currency = 'SOL',
    required this.label,
    this.onPaymentComplete,
    this.onPaymentError,
  }) : super(key: key);

  @override
  _AurasPayWebViewState createState() => _AurasPayWebViewState();
}

class _AurasPayWebViewState extends State<AurasPayWebView> {
  late WebViewController _controller;
  String? paymentUrl;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _createPayment();
  }

  Future<void> _createPayment() async {
    try {
      final response = await http.post(
        Uri.parse('https://your-api.com/create-payment'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'amount': widget.amount,
          'currency': widget.currency,
          'label': widget.label,
        }),
      );

      final data = jsonDecode(response.body);
      if (data['success']) {
        setState(() {
          paymentUrl = data['data']['publicUrl']; // use publicUrl returned by AURAS API
          isLoading = false;
        });
      }
    } catch (error) {
      widget.onPaymentError?.call(error.toString());
    }
  }

  void _handleMessage(String message) {
    try {
      final data = jsonDecode(message);
      
      if (data['type'] == 'PAYMENT_COMPLETED') {
        widget.onPaymentComplete?.call(data['paymentId']);
      } else if (data['type'] == 'PAYMENT_FAILED') {
        widget.onPaymentError?.call(data['error']);
      }
    } catch (error) {
      print('Message parsing error: \$error');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading || paymentUrl == null) {
      return const Center(child: CircularProgressIndicator());
    }

    return WebView(
      initialUrl: paymentUrl!,
      javascriptMode: JavascriptMode.unrestricted,
      onWebViewCreated: (WebViewController webViewController) {
        _controller = webViewController;
      },
      javascriptChannels: {
        JavascriptChannel(
          name: 'AurasPay',
          onMessageReceived: (JavascriptMessage message) {
            _handleMessage(message.message);
          },
        ),
      },
    );
  }
}`}
                    </CodeBlock>
                  </div>

                  {/* iOS Swift WebView */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🍎 iOS Swift WebView</h3>
                    <CodeBlock 
                      language="swift"
                      copyText={`import UIKit
import WebKit

class AurasPayWebViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    
    @IBOutlet weak var webView: WKWebView!
    
    var amount: Double = 0.0
    var currency: String = "SOL"
    var label: String = ""
    
    var onPaymentComplete: ((String) -> Void)?
    var onPaymentError: ((String) -> Void)?
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupWebView()
        createPayment()
    }
    
    func setupWebView() {
        let contentController = WKUserContentController()
        contentController.add(self, name: "AurasPay")
        
        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        
        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.navigationDelegate = self
        view.addSubview(webView)
    }
    
    func createPayment() {
        let url = URL(string: "https://your-api.com/create-payment")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let paymentData = [
            "amount": amount,
            "currency": currency,
            "label": label
        ] as [String : Any]
        
        do {
            request.httpBody = try JSONSerialization.data(withJSONObject: paymentData)
        } catch {
            onPaymentError?("Failed to create payment request")
            return
        }
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let data = data, error == nil else {
                DispatchQueue.main.async {
                    self?.onPaymentError?("Network error")
                }
                return
            }
            
            do {
                if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let success = json["success"] as? Bool, success,
                   let paymentData = json["payment"] as? [String: Any],
                   let paymentId = paymentData["id"] as? String {
                    
                    let paymentUrl = "https://your-domain.com/payment/\\(paymentId)"
                    
                    DispatchQueue.main.async {
                        if let url = URL(string: paymentUrl) {
                            self?.webView.load(URLRequest(url: url))
                        }
                    }
                }
            } catch {
                DispatchQueue.main.async {
                    self?.onPaymentError?("Failed to parse response")
                }
            }
        }.resume()
    }
    
    // MARK: - WKScriptMessageHandler
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "AurasPay",
              let messageBody = message.body as? [String: Any],
              let type = messageBody["type"] as? String else {
            return
        }
        
        switch type {
        case "PAYMENT_COMPLETED":
            if let paymentId = messageBody["paymentId"] as? String {
                onPaymentComplete?(paymentId)
            }
        case "PAYMENT_FAILED":
            if let error = messageBody["error"] as? String {
                onPaymentError?(error)
            }
        default:
            break
        }
    }
}`}
                      copyLabel="ios-swift-webview"
                    >
{`import UIKit
import WebKit

class AurasPayWebViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    
    @IBOutlet weak var webView: WKWebView!
    
    var amount: Double = 0.0
    var currency: String = "SOL"
    var label: String = ""
    
    var onPaymentComplete: ((String) -> Void)?
    var onPaymentError: ((String) -> Void)?
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupWebView()
        createPayment()
    }
    
    func setupWebView() {
        let contentController = WKUserContentController()
        contentController.add(self, name: "AurasPay")
        
        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        
        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.navigationDelegate = self
        view.addSubview(webView)
    }
    
    func createPayment() {
        let url = URL(string: "https://your-api.com/create-payment")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let paymentData = [
            "amount": amount,
            "currency": currency,
            "label": label
        ] as [String : Any]
        
        do {
            request.httpBody = try JSONSerialization.data(withJSONObject: paymentData)
        } catch {
            onPaymentError?("Failed to create payment request")
            return
        }
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let data = data, error == nil else {
                DispatchQueue.main.async {
                    self?.onPaymentError?("Network error")
                }
                return
            }
            
            do {
                if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let success = json["success"] as? Bool, success,
                   let paymentData = json["payment"] as? [String: Any],
                   let paymentId = paymentData["id"] as? String {
                    
                    let paymentUrl = "https://your-domain.com/payment/\\(paymentId)"
                    
                    DispatchQueue.main.async {
                        if let url = URL(string: paymentUrl) {
                            self?.webView.load(URLRequest(url: url))
                        }
                    }
                }
            } catch {
                DispatchQueue.main.async {
                    self?.onPaymentError?("Failed to parse response")
                }
            }
        }.resume()
    }
    
    // MARK: - WKScriptMessageHandler
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "AurasPay",
              let messageBody = message.body as? [String: Any],
              let type = messageBody["type"] as? String else {
            return
        }
        
        switch type {
        case "PAYMENT_COMPLETED":
            if let paymentId = messageBody["paymentId"] as? String {
                onPaymentComplete?(paymentId)
            }
        case "PAYMENT_FAILED":
            if let error = messageBody["error"] as? String {
                onPaymentError?(error)
            }
        default:
            break
        }
    }
}`}
                    </CodeBlock>
                  </div>

                  {/* Integration Flow */}
                  <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg p-6 border border-purple-500/30">
                    <h4 className="text-purple-400 font-medium mb-3">🔄 WebView Integration Flow</h4>
                    <div className="space-y-3 text-gray-300">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">1</div>
                        <div>
                          <div className="font-medium text-white">Create Payment</div>
                          <div className="text-sm">Your app calls your backend API to create a payment via AURAS Pay</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">2</div>
                        <div>
                          <div className="font-medium text-white">Load WebView</div>
                          <div className="text-sm">Load the payment URL in your WebView component</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">3</div>
                        <div>
                          <div className="font-medium text-white">User Pays</div>
                          <div className="text-sm">Customer completes payment using Solana wallet or QR code</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">4</div>
                        <div>
                          <div className="font-medium text-white">Receive Callback</div>
                          <div className="text-sm">WebView sends postMessage with payment result to your native app</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">5</div>
                        <div>
                          <div className="font-medium text-white">Handle Result</div>
                          <div className="text-sm">Your app processes the payment result and updates UI accordingly</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Best Practices */}
                  <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30">
                    <h4 className="text-green-400 font-medium mb-3">✅ WebView Best Practices</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-white font-medium mb-2">Security</h5>
                        <div className="space-y-2 text-gray-300 text-sm">
                          <div>• Always use HTTPS for payment URLs</div>
                          <div>• Validate postMessage origins</div>
                          <div>• Keep API keys on your backend</div>
                          <div>• Implement webhook verification</div>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-white font-medium mb-2">User Experience</h5>
                        <div className="space-y-2 text-gray-300 text-sm">
                          <div>• Show loading states during payment creation</div>
                          <div>• Handle network errors gracefully</div>
                          <div>• Provide clear payment status feedback</div>
                          <div>• Test on different screen sizes</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* E-commerce Integration Guide */}
            {activeSection === 'ecommerce-guide' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-green-400" />
                  E-commerce Integration Guide
                </h2>

                <div className="space-y-8">
                  {/* Step-by-step Integration */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🚀 Complete E-commerce Integration</h3>
                    <p className="text-gray-300 mb-6">
                      Follow this step-by-step guide to integrate AURAS Pay into your e-commerce platform.
                    </p>

                    <div className="space-y-6">
                      {/* Step 1 */}
                      <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30">
                        <h4 className="text-lg font-semibold text-blue-400 mb-3">Step 1: Get Your API Key</h4>
                        <div className="space-y-3 text-gray-300">
                          <p>1. Go to Settings → API Integration in your AURAS Pay dashboard</p>
                          <p>2. Generate a new API key or copy your existing one</p>
                          <p>3. Store it securely in your backend environment variables</p>
                          <CodeBlock language="bash" copyText="AURAS_PAY_API_KEY=your-api-key-here" copyLabel="env-setup">
AURAS_PAY_API_KEY=your-api-key-here
AURAS_PAY_API_URL=https://auraspay.com/api
                          </CodeBlock>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="bg-gradient-to-r from-green-600/20 to-teal-600/20 rounded-lg p-6 border border-green-500/30">
                        <h4 className="text-lg font-semibold text-green-400 mb-3">Step 2: Create Backend Payment Endpoint</h4>
                        <p className="text-gray-300 mb-4">Create a secure backend endpoint to handle payment creation:</p>
                        <CodeBlock 
                          language="javascript"
                          copyText={`// Example: /api/create-payment
app.post('/api/create-payment', async (req, res) => {
  const { items, customerInfo, totalAmount, orderId } = req.body;

  try {
    const response = await fetch('${window.location.origin}/api/v1/payment-links', {
      method: 'POST',
      headers: {
        'X-API-Key': process.env.AURAS_PAY_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fiatAmount: totalAmount,    // auto-converts to crypto via live rates
        fiatCurrency: 'USD',
        currency: 'SOL',
        label: \`Order #\${orderId}\`,
        message: \`Purchase for \${customerInfo.email}\`,
        reference: String(orderId), // stored in webhook payload — use this to look up your order
        webhookUrl: \`\${process.env.APP_URL}/webhook/payment\`
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Payment creation failed' });
  }
});`}
                          copyLabel="backend-endpoint"
                        >
{`// Example: /api/create-payment
app.post('/api/create-payment', async (req, res) => {
  const { items, customerInfo, totalAmount, orderId } = req.body;

  try {
    const response = await fetch('${window.location.origin}/api/v1/payment-links', {
      method: 'POST',
      headers: {
        'X-API-Key': process.env.AURAS_PAY_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fiatAmount: totalAmount,    // auto-converts to crypto via live rates
        fiatCurrency: 'USD',
        currency: 'SOL',
        label: \`Order #\${orderId}\`,
        message: \`Purchase for \${customerInfo.email}\`,
        reference: String(orderId), // stored in webhook payload — use this to look up your order
        webhookUrl: \`\${process.env.APP_URL}/webhook/payment\`
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Payment creation failed' });
  }
});`}
                        </CodeBlock>
                      </div>

                      {/* Step 3 */}
                      <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg p-6 border border-purple-500/30">
                        <h4 className="text-lg font-semibold text-purple-400 mb-3">Step 3: Frontend Checkout Integration</h4>
                        <p className="text-gray-300 mb-4">Add the checkout functionality to your frontend:</p>
                        <CodeBlock 
                          language="javascript"
                          copyText={`// E-commerce checkout integration
class CheckoutManager {
  constructor() {
    this.cart = [];
    this.currentPayment = null;
  }
  
  async processCheckout(customerInfo) {
    const totalAmount = this.calculateTotal();
    
    try {
      // Call your backend to create payment
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: this.cart,
          customerInfo: customerInfo,
          totalAmount: totalAmount
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        this.currentPayment = data.data;
        this.showPaymentModal();
        this.monitorPayment();
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      alert('Checkout failed: ' + error.message);
    }
  }
  
  showPaymentModal() {
    // Display QR code and payment details
    const modal = document.createElement('div');
    modal.innerHTML = \`
      <div class="payment-modal">
        <h3>Complete Your Payment</h3>
        <img src="\${this.currentPayment.qrCode}" alt="Payment QR Code">
        <p>Amount: \${this.currentPayment.amount} \${this.currentPayment.currency}</p>
        <p>Scan with your Solana wallet to pay</p>
        <div class="payment-status">Waiting for payment...</div>
      </div>
    \`;
    document.body.appendChild(modal);
  }
  
  async monitorPayment() {
    const checkStatus = async () => {
      try {
        const response = await fetch(\`/api/payment-status/\${this.currentPayment.id}\`);
        const data = await response.json();
        
        if (data.data.status === 'COMPLETED') {
          this.handlePaymentSuccess();
        } else if (data.data.status === 'FAILED') {
          this.handlePaymentFailure();
        } else {
          // Continue monitoring
          setTimeout(checkStatus, 3000);
        }
      } catch (error) {
        console.error('Status check failed:', error);
        setTimeout(checkStatus, 5000);
      }
    };
    
    checkStatus();
  }
  
  handlePaymentSuccess() {
    // Clear cart, show success message, redirect to success page
    this.cart = [];
    alert('Payment successful! Your order has been confirmed.');
    window.location.href = '/order-success';
  }
  
  handlePaymentFailure() {
    alert('Payment failed. Please try again.');
    // Close modal, allow retry
  }
}`}
                          copyLabel="frontend-checkout"
                        >
{`// E-commerce checkout integration
class CheckoutManager {
  constructor() {
    this.cart = [];
    this.currentPayment = null;
  }
  
  async processCheckout(customerInfo) {
    const totalAmount = this.calculateTotal();
    
    try {
      // Call your backend to create payment
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: this.cart,
          customerInfo: customerInfo,
          totalAmount: totalAmount
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        this.currentPayment = data.data;
        this.showPaymentModal();
        this.monitorPayment();
      }
    } catch (error) {
      console.error('Checkout failed:', error);
    }
  }
  
  showPaymentModal() {
    // Display QR code and payment details
    const modal = document.createElement('div');
    modal.innerHTML = \`
      <div class="payment-modal">
        <h3>Complete Your Payment</h3>
        <img src="\${this.currentPayment.qrCode}" alt="QR Code">
        <p>Amount: \${this.currentPayment.amount} SOL</p>
        <p>Scan with your Solana wallet to pay</p>
      </div>
    \`;
    document.body.appendChild(modal);
  }
  
  async monitorPayment() {
    // Poll payment status every 3 seconds
    const checkStatus = async () => {
      const response = await fetch(\`/api/payment-status/\${this.currentPayment.id}\`);
      const data = await response.json();
      
      if (data.data.status === 'COMPLETED') {
        this.handlePaymentSuccess();
      } else {
        setTimeout(checkStatus, 3000);
      }
    };
    checkStatus();
  }
}`}
                        </CodeBlock>
                      </div>

                      {/* Step 4 */}
                      <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 rounded-lg p-6 border border-orange-500/30">
                        <h4 className="text-lg font-semibold text-orange-400 mb-3">Step 4: Webhook Handler</h4>
                        <p className="text-gray-300 mb-4">Handle payment notifications to fulfill orders:</p>
                        <CodeBlock 
                          language="javascript"
                          copyText={`// Webhook handler for order fulfillment
// Note: webhook payloads use snake_case field names
app.post('/webhook/payment', express.json(), async (req, res) => {
  try {
    const event = req.body;

    if (event.event_type === 'payment.completed') {
      const payment = event.data.payment; // snake_case fields

      // Use the reference field to look up your order
      const orderId = payment.reference;

      if (orderId) {
        // Update order status in database
        await updateOrderStatus(orderId, 'PAID');

        // Send confirmation email
        const order = await getOrder(orderId);
        await sendOrderConfirmation(order.customerEmail, {
          orderId,
          transactionSignature: payment.transaction_signature
        });

        // Trigger fulfillment process
        await triggerFulfillment(orderId);

        console.log(\`Order \${orderId} paid: \${payment.transaction_signature}\`);
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error');
  }
});

async function updateOrderStatus(orderId, status) {
  // await db.orders.update({ id: orderId }, { status });
}

async function sendOrderConfirmation(email, orderData) {
  // await emailService.send(email, 'order-confirmation', orderData);
}

async function triggerFulfillment(orderId) {
  // await fulfillmentService.processOrder(orderId);
}`}
                          copyLabel="webhook-handler"
                        >
{`// Webhook handler for order fulfillment
// Note: webhook payloads use snake_case field names
app.post('/webhook/payment', express.json(), async (req, res) => {
  try {
    const event = req.body;

    if (event.event_type === 'payment.completed') {
      const payment = event.data.payment; // snake_case fields

      // Use the reference field to look up your order
      const orderId = payment.reference;

      if (orderId) {
        // Update order status in database
        await updateOrderStatus(orderId, 'PAID');

        // Send confirmation email
        const order = await getOrder(orderId);
        await sendOrderConfirmation(order.customerEmail, {
          orderId,
          transactionSignature: payment.transaction_signature
        });

        // Trigger fulfillment
        await triggerFulfillment(orderId);
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    res.status(500).send('Error');
  }
});`}
                        </CodeBlock>
                      </div>
                    </div>
                  </div>

                  {/* Currency Conversion */}
                  <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 rounded-lg p-6 border border-yellow-500/30">
                    <h3 className="text-xl font-semibold text-yellow-400 mb-4">💱 Currency Conversion</h3>
                    <p className="text-gray-300 mb-4">
                      Convert USD prices to SOL/USDC using real-time rates:
                    </p>
                    <CodeBlock 
                      language="javascript"
                      copyText={`// Currency conversion helper
class CurrencyConverter {
  constructor() {
    this.rates = { SOL: 250, USDC: 1 }; // Example rates
    this.lastUpdate = 0;
  }
  
  async updateRates() {
    // Update rates every 5 minutes
    if (Date.now() - this.lastUpdate < 5 * 60 * 1000) return;
    
    try {
      // Use CoinGecko API for real rates
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin&vs_currencies=usd');
      const data = await response.json();
      
      this.rates.SOL = data.solana?.usd || 250;
      this.rates.USDC = data['usd-coin']?.usd || 1;
      this.lastUpdate = Date.now();
    } catch (error) {
      console.error('Rate update failed:', error);
    }
  }
  
  usdToToken(usdAmount, token = 'SOL') {
    return usdAmount / this.rates[token];
  }
  
  tokenToUsd(tokenAmount, token = 'SOL') {
    return tokenAmount * this.rates[token];
  }
}

// Usage in payment creation
const converter = new CurrencyConverter();
await converter.updateRates();

const usdTotal = 99.99;
const solAmount = converter.usdToToken(usdTotal, 'SOL');

// Tip: instead of manually converting, pass fiatAmount directly and let AURAS auto-convert:
// const payment = await createPayment({ fiatAmount: usdTotal, fiatCurrency: 'USD', currency: 'SOL', label: 'Product Purchase' });

// Or use the converter if you prefer explicit crypto amounts:
const payment = await createPayment({
  amount: solAmount,
  currency: 'SOL',
  label: 'Product Purchase'
});`}
                      copyLabel="currency-converter"
                    >
{`// Currency conversion helper
class CurrencyConverter {
  constructor() {
    this.rates = { SOL: 250, USDC: 1 }; // Example rates
    this.lastUpdate = 0;
  }
  
  async updateRates() {
    // Update rates every 5 minutes
    if (Date.now() - this.lastUpdate < 5 * 60 * 1000) return;
    
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin&vs_currencies=usd');
      const data = await response.json();
      
      this.rates.SOL = data.solana?.usd || 250;
      this.rates.USDC = data['usd-coin']?.usd || 1;
      this.lastUpdate = Date.now();
    } catch (error) {
      console.error('Rate update failed:', error);
    }
  }
  
  usdToToken(usdAmount, token = 'SOL') {
    return usdAmount / this.rates[token];
  }
}

// Usage
const converter = new CurrencyConverter();
await converter.updateRates();

const solAmount = converter.usdToToken(99.99, 'SOL');`}
                    </CodeBlock>
                  </div>

                  {/* Testing Guide */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">🧪 Testing Your Integration</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { title: 'Test with Small Amounts', desc: 'Start with 0.001 SOL payments' },
                        { title: 'Verify Webhooks', desc: 'Use ngrok or similar for local testing' },
                        { title: 'Check Error Handling', desc: 'Test failed payments and timeouts' },
                        { title: 'Mobile Testing', desc: 'Test QR scanning on mobile devices' },
                        { title: 'Load Testing', desc: 'Test multiple concurrent payments' },
                        { title: 'Security Testing', desc: 'Verify API key protection' }
                      ].map((item, index) => (
                        <div key={index} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                          <h4 className="text-blue-400 font-medium mb-2">{item.title}</h4>
                          <p className="text-gray-300 text-sm">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Examples Section */}
            {activeSection === 'examples' && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Code className="w-6 h-6 text-green-400" />
                  Code Examples
                </h2>

                <div className="space-y-8">
                  {/* JavaScript Example */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-4">JavaScript/Node.js</h3>
                    <CodeBlock 
                      language="javascript"
                      copyText={`const axios = require('axios');

class AURASPayAPI {
  constructor(apiKey, baseURL = '${window.location.origin}/api') {
    this.apiKey = apiKey;
    this.baseURL = baseURL;
  }

  async createPayment(paymentData) {
    try {
      const response = await axios.post(
        \`\${this.baseURL}/v1/payment-links\`,
        paymentData,
        {
          headers: {
            'Authorization': \`Bearer \${this.apiKey}\`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(\`Payment creation failed: \${error.response?.data?.error || error.message}\`);
    }
  }
}

// Usage
const aurasAPI = new AURASPayAPI('${apiKey || 'your-api-key'}');

const payment = await aurasAPI.createPayment({
  amount: 0.1,
  currency: 'SOL',
  label: 'Coffee Purchase',
  webhookUrl: 'https://your-domain.com/webhook'
});

console.log('Payment created:', payment.data.payment.id);`}
                      copyLabel="javascript-example"
                    >
{`const axios = require('axios');

class AURASPayAPI {
  constructor(apiKey, baseURL = '${window.location.origin}/api') {
    this.apiKey = apiKey;
    this.baseURL = baseURL;
  }

  async createPayment(paymentData) {
    try {
      const response = await axios.post(
        \`\${this.baseURL}/v1/payment-links\`,
        paymentData,
        {
          headers: {
            'Authorization': \`Bearer \${this.apiKey}\`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(\`Payment creation failed: \${error.response?.data?.error || error.message}\`);
    }
  }
}

// Usage
const aurasAPI = new AURASPayAPI('${apiKey || 'your-api-key'}');

const payment = await aurasAPI.createPayment({
  amount: 0.1,
  currency: 'SOL',
  label: 'Coffee Purchase',
  webhookUrl: 'https://your-domain.com/webhook'
});

console.log('Payment created:', payment.data.payment.id);`}
                    </CodeBlock>
                  </div>

                  {/* Testing Section */}
                  <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg p-6 border border-purple-500/30">
                    <h4 className="text-purple-400 font-medium mb-3">🧪 Testing Your Integration</h4>
                    <div className="space-y-3 text-gray-300">
                      <div>• Use <a href="https://webhook.site" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">webhook.site <ExternalLink className="w-3 h-3" /></a> to test webhook notifications</div>
                      <div>• Start with small amounts (0.001 SOL) for testing</div>
                      <div>• Check your credit balance regularly during development</div>
                      <div>• Monitor payment status changes in the dashboard</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default ApiDocsPage; 