import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { paymentsAPI, ethereumPayAPI, bnbPayAPI } from '../services/api';
import Layout from '../components/Layout';
import { CreditCard, Copy, Download, QrCode, ExternalLink, CheckCircle, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { useWalletConnectPayment } from '../hooks/useWalletConnectPayment';
import { useBitcoinPayment } from '../hooks/useBitcoinPayment';
import { useTronPayment } from '../hooks/useTronPayment';

export default function CreatePaymentPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'SOL',
    network: 'solana',
    label: '',
    message: '',
    walletAddress: user?.walletAddress || '',
    fiatAmount: '',
    fiatCurrency: 'USD'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [supportedTokens, setSupportedTokens] = useState({});
  const [supportedNetworks, setSupportedNetworks] = useState({});
  const [cryptoPrice, setCryptoPrice] = useState(null);
  const [priceLoading, setPriceLoading] = useState(false);

  // WalletConnect for Ethereum and BNB payments (shared modal, chain switching handled per-call)
  const {
    address: ethAddress,
    isConnected: ethConnected,
    isPending: ethPending,
    connectWallet: ethConnectWallet,
    sendPayment: ethSendPayment,
    sendTokenPayment: ethSendTokenPayment,
    sendRawTransaction: ethSendRaw,
    sendBnbPayment,
    sendBnbTokenPayment,
    sendBnbContractTx,
  } = useWalletConnectPayment();

  // WalletConnect for Bitcoin payments (bip122 rarely supported — URI fallback used)
  const {
    walletProvider: btcWalletProvider,
    sendPayment: btcSendPayment
  } = useBitcoinPayment();

  // TronLink / Trust Wallet DApp browser injection for Tron payments
  const {
    isConnected: tronConnected,
    isPending: tronPending,
    getTronWeb,
    connectWallet: tronConnectWallet,
    sendTRXPayment,
    sendUSDTPayment
  } = useTronPayment();

  // Fetch supported tokens and networks
  useEffect(() => {
    const fetchSupportedTokens = async () => {
      try {
        const response = await paymentsAPI.getSupportedTokens();
        setSupportedTokens(response.data.data.tokens);
        setSupportedNetworks(response.data.data.networks);
      } catch (error) {
        console.error('Error fetching supported tokens:', error);
        // Fallback to default tokens
        setSupportedTokens({
          solana: [
            { symbol: 'SOL', name: 'Solana', decimals: 9 },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6 },
            { symbol: 'USDT', name: 'Tether USD', decimals: 6 }
          ],
          bitcoin: [
            { symbol: 'BTC', name: 'Bitcoin', decimals: 8 }
          ],
          ethereum: [
            { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6 },
            { symbol: 'USDT', name: 'Tether USD', decimals: 6 }
          ],
          tron: [
            { symbol: 'TRX', name: 'Tron', decimals: 6 },
            { symbol: 'USDT', name: 'Tether USD (TRC-20)', decimals: 6 }
          ],
          bnb: [
            { symbol: 'BNB', name: 'BNB', decimals: 18 },
            { symbol: 'USDC', name: 'USD Coin (BEP-20)', decimals: 18 },
            { symbol: 'USDT', name: 'Tether USD (BEP-20)', decimals: 18 }
          ]
        });
        setSupportedNetworks({
          solana: { name: 'Solana', tokens: ['SOL', 'USDC', 'USDT'] },
          bitcoin: { name: 'Bitcoin', tokens: ['BTC'] },
          ethereum: { name: 'Ethereum', tokens: ['ETH', 'USDC', 'USDT'] },
          tron: { name: 'Tron', tokens: ['TRX', 'USDT'] },
          bnb: { name: 'BNB Smart Chain', tokens: ['BNB', 'USDC', 'USDT'] }
        });
      }
    };

    fetchSupportedTokens();
  }, []);

  // ── Price conversion ──────────────────────────────────────────────────────
  const STABLECOINS = ['USDC', 'USDT'];
  const COINGECKO_IDS = {
    SOL: 'solana', ETH: 'ethereum', BTC: 'bitcoin', BNB: 'binancecoin', TRX: 'tron'
  };
  const FIAT_CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'JPY', 'CAD', 'AUD', 'SGD', 'INR'];

  // Fetch price whenever currency or fiat currency changes
  useEffect(() => {
    const currency = formData.currency;
    const fiatCurrency = formData.fiatCurrency;
    if (STABLECOINS.includes(currency)) {
      setCryptoPrice(fiatCurrency === 'USD' ? 1 : null);
      return;
    }
    const coinId = COINGECKO_IDS[currency];
    if (!coinId) { setCryptoPrice(null); return; }
    setPriceLoading(true);
    fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=${fiatCurrency.toLowerCase()}`)
      .then(r => r.json())
      .then(data => {
        const price = data[coinId]?.[fiatCurrency.toLowerCase()];
        setCryptoPrice(price || null);
      })
      .catch(() => setCryptoPrice(null))
      .finally(() => setPriceLoading(false));
  }, [formData.currency, formData.fiatCurrency]);

  // Convert fiat → crypto when fiat changes
  const handleFiatAmountChange = (e) => {
    const fiat = e.target.value;
    setFormData(prev => {
      const newState = { ...prev, fiatAmount: fiat };
      if (fiat && cryptoPrice) {
        const crypto = parseFloat(fiat) / cryptoPrice;
        newState.amount = isNaN(crypto) ? '' : crypto.toFixed(8).replace(/\.?0+$/, '');
      } else if (!fiat) {
        newState.amount = '';
      }
      return newState;
    });
  };

  // Convert crypto → fiat when crypto changes
  const handleCryptoAmountChange = (e) => {
    const crypto = e.target.value;
    setFormData(prev => {
      const newState = { ...prev, amount: crypto };
      if (crypto && cryptoPrice) {
        const fiat = parseFloat(crypto) * cryptoPrice;
        newState.fiatAmount = isNaN(fiat) ? '' : fiat.toFixed(2);
      } else if (!crypto) {
        newState.fiatAmount = '';
      }
      return newState;
    });
  };

  // Helper functions for address formatting
  const getAddressPlaceholder = (network) => {
    switch (network) {
      case 'solana':
        return '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
      case 'bitcoin':
        return 'bc1p... or bc1q... or 1... or 3...';
      case 'ethereum':
        return '0x742d35Cc6634C0532925a3b8D4C0C8b3C2e1e1e1';
      case 'bnb':
        return '0x742d35Cc6634C0532925a3b8D4C0C8b3C2e1e1e1';
      case 'tron':
        return 'TXFBqBbqJommqZf7G7pMF8...';
      default:
        return 'Enter wallet address';
    }
  };

  const getAddressHelpText = (network) => {
    switch (network) {
      case 'solana':
        return 'Solana wallet address (Base58 format, ~44 characters)';
      case 'bitcoin':
        return 'Bitcoin wallet address (Legacy, SegWit, or Taproot format)';
      case 'ethereum':
        return 'Ethereum wallet address (Hex format, 42 characters starting with 0x)';
      case 'bnb':
        return 'BNB Smart Chain wallet address (Hex format, 42 characters starting with 0x)';
      case 'tron':
        return 'Tron wallet address (starts with T, 34 characters)';
      default:
        return 'The wallet address where funds will be sent';
    }
  };

  const getNetworkWalletText = (network) => {
    switch (network) {
      case 'solana':
        return 'Scan with any Solana wallet (Phantom, Solflare, etc.)';
      case 'bitcoin':
        return 'Scan with any Bitcoin wallet';
      case 'ethereum':
        return 'Scan with any Ethereum wallet (MetaMask, Trust Wallet, etc.)';
      case 'bnb':
        return 'Scan with any BNB-compatible wallet (MetaMask, Trust Wallet, Binance Chain Wallet, etc.)';
      case 'tron':
        return 'Scan with any Tron wallet (TronLink, BitKeep, Trust Wallet, etc.)';
      default:
        return 'Scan with a compatible wallet';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        fiatAmount: formData.fiatAmount ? parseFloat(formData.fiatAmount) : undefined,
        fiatCurrency: formData.fiatAmount ? formData.fiatCurrency : undefined
      };
      const response = await paymentsAPI.createPaymentLink(payload);
      setPaymentResult(response.data.data);
      toast.success('Payment link created successfully!');
    } catch (error) {
      console.error('Payment creation error:', error);
      toast.error(error.response?.data?.error || 'Failed to create payment link');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // If network changes, update currency to first available token and use network-specific wallet address
    if (name === 'network' && supportedNetworks[value]) {
      const firstToken = supportedNetworks[value].tokens[0];
      let addressForNetwork = '';
      if (value === 'solana') {
        addressForNetwork = user?.walletAddress || '';
      } else if (value === 'ethereum') {
        addressForNetwork = user?.ethAddress || '';
      } else if (value === 'bitcoin') {
        addressForNetwork = user?.btcAddress || '';
      } else if (value === 'bnb') {
        addressForNetwork = user?.bnbAddress || '';
      } else if (value === 'tron') {
        addressForNetwork = user?.tronAddress || '';
      }
      setFormData(prev => ({
        ...prev,
        [name]: value,
        currency: firstToken,
        walletAddress: addressForNetwork,
        amount: '',
        fiatAmount: ''
      }));
    } else if (name === 'currency') {
      // Reset amounts when currency changes so stale conversions don't persist
      setFormData(prev => ({ ...prev, [name]: value, amount: '', fiatAmount: '' }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  const downloadQRCode = () => {
    if (!paymentResult?.payment?.qrCodeData) return;

    const link = document.createElement('a');
    link.download = `payment-qr-${paymentResult.payment.id}.png`;
    link.href = paymentResult.payment.qrCodeData;
    link.click();
    toast.success('QR code downloaded!');
  };

  const sendEthereumTransaction = async (toAddress, valueWei) => {
    try {
      if (typeof window.ethereum === 'undefined') {
        toast.error('Please open this page in your wallet app (Phantom, Trust Wallet, or MetaMask)', {
          duration: 6000
        });
        return;
      }

      console.log('Web3 provider detected, sending transaction...');

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });

      if (!accounts || accounts.length === 0) {
        toast.error('No Ethereum accounts found. Please unlock your wallet.');
        return;
      }

      // Send transaction
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: accounts[0],
          to: toAddress,
          value: '0x' + BigInt(valueWei).toString(16),
        }],
      });

      console.log('Transaction sent:', txHash);
      toast.success('Transaction sent! Hash: ' + txHash.slice(0, 10) + '...', {
        duration: 6000,
        icon: '✅'
      });
    } catch (error) {
      console.error('Transaction error:', error);
      if (error.code === 4001) {
        toast.error('Transaction rejected');
      } else {
        toast.error('Transaction failed: ' + error.message);
      }
    }
  };

  const handleWalletConnectPayment = async () => {
    // Connect wallet first if needed
    if (!ethConnected) {
      await ethConnectWallet();
      toast.info('Wallet connected! Click "Send Payment" again to complete transaction.');
      return;
    }

    try {
      const paymentId = paymentResult.payment.id;
      const currency  = paymentResult.payment.currency;

      // Fetch unsigned tx parameters from the splitter backend endpoint
      const res = await ethereumPayAPI.buildTransaction(paymentId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;

      // ── ETH: single transaction ────────────────────────────────────────────
      if (!requiresApproval && transaction) {
        await ethSendRaw({
          to:    transaction.to,
          value: BigInt(transaction.value),
          data:  transaction.data,
        });
        toast.success('Payment sent! 99% to merchant, 1% platform fee deducted.', { duration: 6000 });
        return;
      }

      // ── USDC / USDT: approve → split (two transactions) ───────────────────
      if (requiresApproval && steps?.length === 2) {
        const [approveStep, splitStep] = steps;

        toast('Step 1 of 2: Approving token spend...', { icon: '🔑', duration: 4000 });
        await ethSendRaw({ to: approveStep.to, value: BigInt(0), data: approveStep.data });

        toast('Step 2 of 2: Sending payment...', { icon: '💸', duration: 4000 });
        await ethSendRaw({ to: splitStep.to, value: BigInt(0), data: splitStep.data });

        toast.success(`${currency} payment sent! 99% to merchant, 1% platform fee.`, { duration: 6000 });
        return;
      }

      toast.error('Unexpected response from payment server');
    } catch (error) {
      console.error('WalletConnect Ethereum payment error:', error);
      // Toast already shown by sendRawTransaction on rejection — avoid double toasts
    }
  };

  const handleBitcoinPayment = async () => {
    const url = paymentResult.payment.solanaPayUrl;
    const match = url.match(/bitcoin:([^?]+)\?amount=([0-9.]+)/);
    if (!match) {
      toast.error('Invalid Bitcoin payment URL');
      return;
    }

    const recipientAddress = match[1];
    const amountBTC = match[2];

    // Try bip122 WalletConnect provider if available (rare wallet support)
    if (btcWalletProvider) {
      try {
        await btcSendPayment(recipientAddress, amountBTC);
        return;
      } catch (error) {
        console.error('bip122 payment failed, falling back to URI:', error);
      }
    }

    // Standard fallback: open bitcoin: URI (opens native Bitcoin wallet app)
    window.open(url, '_blank');
    toast.info('Opening your Bitcoin wallet app. Complete the payment there.');
  };

  const handleBnbPayment = async () => {
    if (!ethConnected) {
      await ethConnectWallet();
      toast.info('Wallet connected! Click "Send Payment" again to complete transaction.');
      return;
    }

    try {
      // publicId (pay_xxx) — the route looks up by public_id, not UUID
      const publicId = paymentResult.payment.publicId;
      const currency = paymentResult.payment.currency;

      const res = await bnbPayAPI.buildTransaction(publicId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;

      // BNB native — single tx calling splitPayment on the splitter contract
      // sendBnbContractTx handles BSC chain switch internally (no chainId param needed)
      if (!requiresApproval && transaction) {
        const hash = await sendBnbContractTx({
          to:    transaction.to,
          value: BigInt(transaction.value),
          data:  transaction.data,
        });
        if (hash) await bnbPayAPI.confirmTransaction(publicId, hash).catch(() => {});
        toast.success('Payment sent! 99% to merchant, 1% platform fee deducted.', { duration: 6000 });
        return;
      }

      // USDT / USDC — approve then splitTokenPayment (two txs)
      if (requiresApproval && steps?.length === 2) {
        const [approveStep, splitStep] = steps;

        toast('Step 1 of 2: Approving token spend...', { icon: '🔑', duration: 4000 });
        await sendBnbContractTx({ to: approveStep.to, value: BigInt(0), data: approveStep.data });

        toast('Step 2 of 2: Sending payment...', { icon: '💸', duration: 4000 });
        const hash = await sendBnbContractTx({ to: splitStep.to, value: BigInt(0), data: splitStep.data });

        if (hash) await bnbPayAPI.confirmTransaction(publicId, hash).catch(() => {});
        toast.success(`${currency} payment sent! 99% to merchant, 1% platform fee.`, { duration: 6000 });
        return;
      }

      toast.error('Unexpected response from payment server');
    } catch (error) {
      console.error('BNB payment error:', error);
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        toast.error('Transaction rejected');
      } else if (error.message?.includes('insufficient funds')) {
        toast.error('Insufficient BNB balance (gas fees are paid in BNB)');
      } else {
        toast.error(`Payment failed: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const handleTronPayment = async () => {
    const url = paymentResult.payment.solanaPayUrl;
    const currency = paymentResult.payment.currency;
    const recipient = paymentResult.recipientWallet;
    const amount = paymentResult.payment.amount;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // If TronLink or Trust Wallet DApp browser is injected — send directly in-page
    const tw = getTronWeb();
    if (tw) {
      try {
        if (!tronConnected) {
          const ok = await tronConnectWallet();
          if (!ok) return;
          toast.info('Wallet connected! Click "Send Payment" again to complete.');
          return;
        }
        let txId;
        if (currency === 'USDT') {
          txId = await sendUSDTPayment(recipient, amount);
        } else {
          txId = await sendTRXPayment(recipient, amount);
        }
        toast.success(`Payment sent! TxID: ${txId.slice(0, 12)}...`, { duration: 6000, icon: '✅' });
      } catch (err) {
        console.error('Tron payment error:', err);
        if (err.message?.toLowerCase().includes('cancel') || err.message?.toLowerCase().includes('reject')) {
          toast.error('Transaction rejected');
        } else {
          toast.error('Payment failed: ' + err.message);
        }
      }
      return;
    }

    // No injection — fall back to deep link
    if (isMobile) {
      window.location.href = url;
      toast.success('Opening wallet app...', { duration: 3000 });
    } else {
      toast.info('Install the TronLink browser extension to pay from desktop, or scan the QR code with Trust Wallet on mobile.', { duration: 7000 });
    }
  };

  const openPaymentLink = (url) => {
    console.log('Opening payment link:', url);
    console.log('User agent:', navigator.userAgent);
    console.log('Payment network:', paymentResult.payment.network);

    try {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const network = paymentResult.payment.network;

      // For Ethereum - use WalletConnect
      if (network === 'ethereum') {
        handleWalletConnectPayment();
        return;
      }

      // For Bitcoin - use WalletConnect
      if (network === 'bitcoin') {
        handleBitcoinPayment();
        return;
      }

      // For BNB - handle similar to Ethereum
      if (network === 'bnb') {
        handleBnbPayment();
        return;
      }

      // For Tron - open tron: URI
      if (network === 'tron') {
        handleTronPayment();
        return;
      }

      // For Solana (works well) or desktop
      if (isMobile) {
        console.log('Mobile detected, using window.location.href');
        window.location.href = url;

        toast.success('Opening wallet app...', {
          icon: '🔓',
          duration: 3000
        });
      } else {
        // Desktop: use iframe method
        console.log('Desktop detected, using iframe method');

        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;
        document.body.appendChild(iframe);

        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1000);

        toast.success('Opening wallet...', {
          icon: '🔓',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Error opening payment link:', error);
      toast.error('Could not open wallet. Please scan the QR code above.', {
        duration: 5000
      });
    }
  };

  const resetForm = () => {
    setPaymentResult(null);
    setFormData({
      amount: '',
      currency: 'SOL',
      network: 'solana',
      label: '',
      message: '',
      walletAddress: user?.walletAddress || '',
      fiatAmount: '',
      fiatCurrency: 'USD'
    });
    setCryptoPrice(null);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{t('dashboard.create_payment_page.title')}</h1>
            <p className="text-gray-400 mt-2">{t('dashboard.create_payment_page.subtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Form */}
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="h-6 w-6 text-accent-primary" />
              <h2 className="text-xl font-semibold text-white">{t('dashboard.create_payment_page.form.payment_details')}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Network Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.network')}
                </label>
                <select
                  name="network"
                  value={formData.network}
                  onChange={handleInputChange}
                  className="input"
                >
                  {Object.entries(supportedNetworks).map(([key, network]) => (
                    <option key={key} value={key}>
                      {network.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Currency selector */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.currency')}
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="input"
                >
                  {supportedNetworks[formData.network]?.tokens.map(token => (
                    <option key={token} value={token}>{token}</option>
                  ))}
                </select>
              </div>

              {/* Fiat amount (optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Fiat Amount <span className="text-gray-500 font-normal">(optional — auto-converts to crypto)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={formData.fiatAmount}
                    onChange={handleFiatAmountChange}
                    step="0.01"
                    min="0"
                    className="input flex-1"
                    placeholder="e.g. 10.00"
                  />
                  <select
                    name="fiatCurrency"
                    value={formData.fiatCurrency}
                    onChange={handleInputChange}
                    className="input w-24"
                  >
                    {FIAT_CURRENCIES.map(fc => (
                      <option key={fc} value={fc}>{fc}</option>
                    ))}
                  </select>
                </div>
                {priceLoading && (
                  <p className="text-xs text-gray-500 mt-1">Fetching live price...</p>
                )}
                {!priceLoading && cryptoPrice && formData.fiatCurrency === 'USD' && !STABLECOINS.includes(formData.currency) && (
                  <p className="text-xs text-gray-500 mt-1">
                    1 {formData.currency} ≈ ${cryptoPrice.toLocaleString()} USD
                  </p>
                )}
                {!priceLoading && !cryptoPrice && !STABLECOINS.includes(formData.currency) && (
                  <p className="text-xs text-yellow-600 mt-1">Price unavailable — enter crypto amount directly below</p>
                )}
              </div>

              {/* Crypto amount */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.amount')} <span className="text-gray-500 font-normal">({formData.currency})</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleCryptoAmountChange}
                  step="0.000000001"
                  min="0"
                  required
                  className="input"
                  placeholder={STABLECOINS.includes(formData.currency) ? '10.00' : '0.1'}
                />
                {formData.fiatAmount && formData.amount && (
                  <p className="text-xs text-green-400 mt-1">
                    {formData.fiatAmount} {formData.fiatCurrency} ≈ {formData.amount} {formData.currency}
                  </p>
                )}
              </div>

              {/* Label */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.label')}
                </label>
                <input
                  type="text"
                  name="label"
                  value={formData.label}
                  onChange={handleInputChange}
                  maxLength="100"
                  required
                  className="input"
                  placeholder={t('dashboard.create_payment_page.form.label_placeholder')}
                />
                <p className="text-xs text-gray-400 mt-1">{t('dashboard.create_payment_page.form.label_help')}</p>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.message')}
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  maxLength="200"
                  rows="3"
                  className="input"
                  placeholder={t('dashboard.create_payment_page.form.message_placeholder')}
                />
              </div>

              {/* Wallet Address */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('dashboard.create_payment_page.form.wallet_address').replace('{network}', formData.network.charAt(0).toUpperCase() + formData.network.slice(1))}
                </label>
                <input
                  type="text"
                  name="walletAddress"
                  value={formData.walletAddress}
                  onChange={handleInputChange}
                  required
                  className="input"
                  placeholder={getAddressPlaceholder(formData.network)}
                />
                <p className="text-xs text-gray-400 mt-1">
                  {getAddressHelpText(formData.network)}
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {t('dashboard.create_payment_page.form.creating')}
                  </span>
                ) : (
                  t('dashboard.create_payment_page.form.submit')
                )}
              </button>

            </form>
          </div>

          {/* Payment Result */}
          {paymentResult ? (
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="h-6 w-6 text-green-400" />
                <h2 className="text-xl font-semibold text-white">{t('dashboard.create_payment_page.result.title')}</h2>
              </div>

              <div className="space-y-6">
                {/* BNB QR Code Instructions */}
                {paymentResult.payment.network === 'bnb' && (
                  <div className="bg-yellow-900/20 border border-yellow-600/50 rounded-lg p-3">
                    <p className="text-sm text-yellow-300 text-center">
                      {t('dashboard.create_payment_page.result.bnb_instruction')}
                    </p>
                  </div>
                )}

                {/* Tron QR Code Instructions */}
                {paymentResult.payment.network === 'tron' && (
                  <div className="bg-red-900/20 border border-red-600/50 rounded-lg p-3 space-y-2">
                    <p className="text-sm text-red-300 text-center font-medium">
                      Scan with Trust Wallet, TronLink, or BitKeep
                    </p>
                    {paymentResult.payment.currency === 'USDT' && (
                      <div className="bg-red-950/40 rounded p-2 text-xs text-red-300 space-y-1">
                        <p>⚠️ After your wallet opens, it may default to <strong>TRX</strong>. You must:</p>
                        <ol className="list-decimal list-inside space-y-1 pl-1">
                          <li>Change the token to <strong>USDT (TRC-20)</strong></li>
                          <li>Enter amount: <strong>{paymentResult.payment.amount} USDT</strong></li>
                          <li>Confirm the recipient address matches</li>
                        </ol>
                      </div>
                    )}
                  </div>
                )}

                {/* QR Code */}
                <div className="text-center">
                  <div className="inline-block p-4 bg-gray-800 border-2 border-gray-700 rounded-lg">
                    <img
                      src={paymentResult.payment.qrCodeData}
                      alt="Payment QR Code"
                      className="w-48 h-48 mx-auto"
                    />
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    {t(`dashboard.create_payment_page.result.scan_wallet_${paymentResult.payment.network}`)}
                  </p>
                </div>

                {/* Shareable Public Link */}
                {paymentResult.publicUrl && (
                  <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-600/50 rounded-lg p-4">
                    <label className="block text-sm font-medium text-white mb-2">
                      {t('dashboard.create_payment_page.result.shareable_link_label')}
                    </label>
                    <div className="flex">
                      <input
                        type="text"
                        value={paymentResult.publicUrl}
                        readOnly
                        className="flex-1 px-3 py-2 border border-purple-600/50 rounded-l-lg bg-gray-800 text-gray-200 text-sm font-mono"
                      />
                      <button
                        onClick={() => copyToClipboard(paymentResult.publicUrl, t('dashboard.create_payment_page.result.shareable_link'))}
                        className="px-3 py-2 bg-purple-600 text-white rounded-r-lg hover:bg-purple-700 transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {t('dashboard.create_payment_page.result.shareable_link_help')}
                    </p>
                  </div>
                )}

                {/* Payment Details */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      {t('dashboard.create_payment_page.result.payment_url')}
                    </label>
                    <div className="flex">
                      <input
                        type="text"
                        value={paymentResult.payment.solanaPayUrl}
                        readOnly
                        className="flex-1 px-3 py-2 border border-gray-700 rounded-l-lg bg-gray-800 text-gray-300 text-sm"
                      />
                      <button
                        onClick={() => copyToClipboard(paymentResult.payment.solanaPayUrl, t('dashboard.create_payment_page.result.payment_url_copy'))}
                        className="px-3 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        {t('dashboard.create_payment_page.result.amount')}
                      </label>
                      <p className="text-lg font-semibold text-white">
                        {paymentResult.payment.amount} {paymentResult.payment.currency}
                      </p>
                      {paymentResult.payment.fiatAmount && (
                        <p className="text-sm text-gray-400 mt-0.5">
                          ≈ {paymentResult.payment.fiatAmount} {paymentResult.payment.fiatCurrency}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        {t('dashboard.create_payment_page.result.status')}
                      </label>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-900/30 text-yellow-400 border border-yellow-600/50">
                        {paymentResult.payment.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      {t('dashboard.create_payment_page.result.recipient_wallet')}
                    </label>
                    <p className="text-sm text-gray-400 font-mono break-all">
                      {paymentResult.recipientWallet}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {/* BNB Payment */}
                  {paymentResult.payment.network === 'tron' ? null : /* BNB Payment */
                  paymentResult.payment.network === 'bnb' ? (
                    <>
                      <button
                        onClick={handleBnbPayment}
                        disabled={ethPending}
                        className="w-full px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Wallet className="h-4 w-4" />
                        {ethPending ? t('dashboard.create_payment_page.result.processing') : ethConnected ? t('dashboard.create_payment_page.result.send_payment') : t('dashboard.create_payment_page.result.connect_wallet')}
                      </button>

                      {ethConnected && (
                        <div className="bg-green-900 bg-opacity-30 border border-green-500 rounded-lg p-3 text-center">
                          <p className="text-xs text-green-300">
                            {t('dashboard.create_payment_page.result.wallet_connected')}
                          </p>
                        </div>
                      )}

                      {!ethConnected && (
                        <div className="bg-yellow-900/30 border border-yellow-600/50 rounded-lg p-3 text-center">
                          <p className="text-xs text-yellow-300">
                            Connect MetaMask, Trust Wallet, or any WalletConnect-compatible wallet
                          </p>
                        </div>
                      )}
                    </>
                  ) : paymentResult.payment.network === 'ethereum' ? (
                    <>
                      <button
                        onClick={handleWalletConnectPayment}
                        disabled={ethPending}
                        className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Wallet className="h-4 w-4" />
                        {ethPending ? t('dashboard.create_payment_page.result.processing') : ethConnected ? t('dashboard.create_payment_page.result.send_payment') : t('dashboard.create_payment_page.result.connect_wallet')}
                      </button>

                      {ethConnected && (
                        <div className="bg-green-900 bg-opacity-30 border border-green-500 rounded-lg p-3 text-center">
                          <p className="text-xs text-green-300">
                            {t('dashboard.create_payment_page.result.wallet_connected')}
                          </p>
                        </div>
                      )}

                      {!ethConnected && (
                        <div className="bg-blue-900/30 border border-blue-600/50 rounded-lg p-3 text-center">
                          <p className="text-xs text-blue-300">
                            {t('dashboard.create_payment_page.result.connect_multi_wallets')}
                          </p>
                        </div>
                      )}
                    </>
                  ) : paymentResult.payment.network === 'bitcoin' ? (
                    <>
                      <button
                        onClick={handleBitcoinPayment}
                        className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 font-medium"
                      >
                        <Wallet className="h-4 w-4" />
                        Open Bitcoin Wallet
                      </button>
                      <div className="bg-orange-900/30 border border-orange-600/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-orange-300">
                          Opens your Bitcoin wallet app with payment details pre-filled. Scan the QR code above if using a mobile wallet.
                        </p>
                      </div>
                    </>
                  ) : (
                    /* For Solana - use existing method */
                    <button
                      onClick={() => openPaymentLink(paymentResult.payment.solanaPayUrl)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {t('dashboard.create_payment_page.result.open_in_wallet')}
                    </button>
                  )}

                  <p className="text-xs text-gray-400 text-center">
                    {t('dashboard.create_payment_page.result.scan_qr_help')}
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={downloadQRCode}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      {t('dashboard.create_payment_page.result.download_qr')}
                    </button>
                    <button
                      onClick={() => window.open(`/payments/${paymentResult.payment.id}`, '_blank')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {t('dashboard.create_payment_page.result.view_details')}
                    </button>
                  </div>
                </div>

                {/* Create Another */}
                <button
                  onClick={resetForm}
                  className="w-full bg-gray-800 text-gray-200 py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
                >
                  {t('dashboard.create_payment_page.result.create_another')}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-800 rounded-lg border-2 border-dashed border-gray-700 p-12 text-center">
              <QrCode className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">{t('dashboard.create_payment_page.ready_to_generate.title')}</h3>
              <p className="text-gray-400">{t('dashboard.create_payment_page.ready_to_generate.message')}</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
} 