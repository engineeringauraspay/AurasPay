import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { paymentsAPI } from '../services/api';
import Layout from '../components/Layout';
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  Wallet,
  Hash,
  FileText,
  DollarSign,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import QRCode from 'qrcode';
import { useWalletConnectPayment } from '../hooks/useWalletConnectPayment';
import { useBitcoinPayment } from '../hooks/useBitcoinPayment';
import { downloadInvoice } from '../utils/invoiceGenerator';

export default function PaymentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // WalletConnect for Ethereum payments
  const {
    isConnected: ethConnected,
    isPending: ethPending,
    connectWallet: ethConnectWallet,
    sendPayment: ethSendPayment,
    sendTokenPayment: ethSendTokenPayment
  } = useWalletConnectPayment();

  // WalletConnect for Bitcoin payments (bip122 rarely supported — URI fallback used)
  const {
    walletProvider: btcWalletProvider,
    sendPayment: btcSendPayment
  } = useBitcoinPayment();

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      setIsMobile(mobile);
    };
    checkMobile();
  }, []);

  const getStatusConfig = () => ({
    PENDING: {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: Clock,
      label: t('dashboard.payments_page.filters.pending')
    },
    COMPLETED: {
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: CheckCircle,
      label: t('dashboard.payments_page.filters.completed')
    },
    EXPIRED: {
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: XCircle,
      label: t('dashboard.payments_page.filters.expired')
    },
    FAILED: {
      color: 'bg-red-100 text-red-800 border-red-200',
      icon: XCircle,
      label: t('dashboard.payments_page.filters.failed')
    }
  });

  useEffect(() => {
    fetchPaymentDetails();
  }, [id]);

  useEffect(() => {
    if (payment?.solanaPayUrl) {
      generateQRCode(payment.solanaPayUrl);
    }

    // Auto-trigger BNB payment when page loads from QR scan
    // Only trigger once per payment session to avoid loops
    if (payment?.network === 'bnb' && payment?.status === 'PENDING') {
      const autoTriggerKey = `bnb_auto_trigger_${payment.id}`;
      const hasAutoTriggered = sessionStorage.getItem(autoTriggerKey);

      if (!hasAutoTriggered) {
        // Mark as triggered
        sessionStorage.setItem(autoTriggerKey, 'true');

        // Small delay to ensure page is fully loaded
        setTimeout(() => {
          console.log('Auto-triggering BNB payment for QR scan');
          handleBnbPayment();
        }, 1000);
      }
    }
  }, [payment]);

  const fetchPaymentDetails = async () => {
    setIsLoading(true);
    try {
      const response = await paymentsAPI.getPayment(id);
      setPayment(response.data.data.payment);
    } catch (error) {
      console.error('Failed to fetch payment details:', error);
      toast.error('Failed to load payment details');
      navigate('/payments');
    } finally {
      setIsLoading(false);
    }
  };

  const generateQRCode = async (url) => {
    try {
      const qrUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrCodeUrl(qrUrl);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  const handleDownloadInvoice = () => {
    try {
      const merchantInfo = {
        name: user?.name || '',
        companyName: user?.companyName || '',
        legalTradeName: user?.legalTradeName || '',
        registeredAddress: user?.registeredAddress || '',
        companyMobile: user?.companyMobile || '',
        taxNumber: user?.taxNumber || '',
        location: user?.location || '',
        city: user?.city || '',
        email: user?.email || ''
      };

      // Pass the QR code to the invoice generator
      downloadInvoice(payment, merchantInfo, qrCodeUrl);
      toast.success(t('dashboard.payment_details_page.invoice_downloaded') || 'Invoice downloaded successfully!');
    } catch (error) {
      console.error('Failed to generate invoice:', error);
      toast.error(t('dashboard.payment_details_page.invoice_error') || 'Failed to generate invoice');
    }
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
    try {
      console.log('handleWalletConnectPayment called, ethConnected:', ethConnected, 'ethPending:', ethPending);

      const url = payment.solanaPayUrl;

      // If not connected, connect first
      if (!ethConnected) {
        console.log('Wallet not connected, opening modal...');
        toast.info('Opening wallet connection modal...');
        try {
          ethConnectWallet();
          toast.success('Wallet connection initiated! Click button again to send payment.');
          return;
        } catch (err) {
          console.error('Failed to connect wallet:', err);
          toast.error('Failed to open wallet connection');
          return;
        }
      }

      // ERC-20 token transfer (USDT/USDC): ethereum:CONTRACT/transfer?address=RECIPIENT&uint256=AMOUNT
      const erc20Match = url.match(/ethereum:([^/?]+)\/transfer\?address=([^&]+)&uint256=(\d+)/);
      if (erc20Match) {
        const contractAddress = erc20Match[1];
        const toAddress = erc20Match[2];
        const amountWei = erc20Match[3];
        console.log('WalletConnect ERC-20 payment:', { contractAddress, toAddress, amountWei });
        await ethSendTokenPayment(contractAddress, toAddress, amountWei);
        setTimeout(() => fetchPaymentDetails(), 2000);
        return;
      }

      // Native ETH transfer: ethereum:ADDRESS?value=WEI (with optional @chainId)
      const ethMatch = url.match(/ethereum:([^?@]+)(?:@\d+)?\?value=(\d+)/);
      if (ethMatch) {
        const toAddress = ethMatch[1];
        const valueWei = ethMatch[2];
        const valueEth = (parseFloat(valueWei) / 1e18).toString();
        console.log('WalletConnect ETH payment:', { toAddress, valueEth });
        await ethSendPayment(toAddress, valueEth);
        setTimeout(() => fetchPaymentDetails(), 2000);
        return;
      }

      toast.error('Invalid payment URL');
    } catch (error) {
      console.error('WalletConnect Ethereum payment error:', error);
      if (!error.message?.includes('User rejected')) {
        toast.error('Payment failed: ' + (error.message || 'Unknown error'));
      }
    }
  };

  const handleBitcoinPayment = async () => {
    const url = payment.solanaPayUrl;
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
        setTimeout(() => fetchPaymentDetails(), 2000);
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
    try {
      const paymentUrl = payment.solanaPayUrl;
      console.log('Parsing BNB payment URL:', paymentUrl);

      // Parse BNB URI - can be either native BNB or BEP-20 token
      // Format 1: ethereum:address@chainId?value=amount (native BNB)
      // Format 2: ethereum:tokenAddress@chainId/transfer?address=recipient&uint256=amount (BEP-20)

      let toAddress, valueWei, tokenAddress, isTokenTransfer = false;

      // Try to match BEP-20 token transfer format first
      const tokenMatch = paymentUrl.match(/ethereum:([^@]+)@(\d+)\/transfer\?address=([^&]+)&uint256=(\d+)/);
      if (tokenMatch) {
        tokenAddress = tokenMatch[1];
        const chainId = tokenMatch[2];
        toAddress = tokenMatch[3];
        valueWei = tokenMatch[4];
        isTokenTransfer = true;
        console.log('BEP-20 token payment:', { tokenAddress, toAddress, valueWei, chainId });
      } else {
        // Try native BNB format
        const nativeMatch = paymentUrl.match(/ethereum:([^@]+)@(\d+)\?value=(\d+)/);
        if (nativeMatch) {
          toAddress = nativeMatch[1];
          const chainId = nativeMatch[2];
          valueWei = nativeMatch[3];
          console.log('Native BNB payment:', { toAddress, valueWei, chainId });
        } else {
          toast.error('Invalid BNB payment URL format');
          return;
        }
      }

      // Use Ethereum provider (BSC is EVM-compatible)
      if (typeof window.ethereum === 'undefined') {
        toast.error('Please open this page in your wallet app (MetaMask, Trust Wallet, etc.)', {
          duration: 6000
        });
        return;
      }

      // Determine chain ID based on environment (should match backend)
      const targetChainId = process.env.NODE_ENV === 'production' ? '0x38' : '0x61'; // 56 (mainnet) or 97 (testnet)
      const chainName = process.env.NODE_ENV === 'production' ? 'BNB Smart Chain' : 'BNB Smart Chain Testnet';
      const rpcUrl = process.env.NODE_ENV === 'production'
        ? 'https://bsc-dataseed.binance.org/'
        : 'https://data-seed-prebsc-1-s1.binance.org:8545/';
      const explorerUrl = process.env.NODE_ENV === 'production'
        ? 'https://bscscan.com'
        : 'https://testnet.bscscan.com';

      // Switch to BSC network
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: targetChainId }],
        });
      } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask
        if (switchError.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: targetChainId,
                chainName: chainName,
                nativeCurrency: {
                  name: 'BNB',
                  symbol: 'BNB',
                  decimals: 18
                },
                rpcUrls: [rpcUrl],
                blockExplorerUrls: [explorerUrl]
              }],
            });
          } catch (addError) {
            toast.error('Failed to add BSC network');
            return;
          }
        } else {
          toast.error('Failed to switch to BSC network');
          return;
        }
      }

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });

      if (!accounts || accounts.length === 0) {
        toast.error('No accounts found. Please unlock your wallet.');
        return;
      }

      let txHash;

      if (isTokenTransfer) {
        // BEP-20 token transfer - need to call the transfer function
        // ERC20/BEP-20 transfer function signature
        const transferFunctionSignature = '0xa9059cbb'; // transfer(address,uint256)

        // Encode parameters: address (32 bytes) + amount (32 bytes)
        const addressParam = toAddress.replace('0x', '').padStart(64, '0');
        const amountParam = BigInt(valueWei).toString(16).padStart(64, '0');
        const data = transferFunctionSignature + addressParam + amountParam;

        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [{
            from: accounts[0],
            to: tokenAddress,
            data: data,
            value: '0x0', // No native BNB sent for token transfers
          }],
        });
      } else {
        // Native BNB transfer
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [{
            from: accounts[0],
            to: toAddress,
            value: '0x' + BigInt(valueWei).toString(16),
          }],
        });
      }

      console.log('BNB transaction sent:', txHash);
      toast.success('Transaction sent! Hash: ' + txHash.slice(0, 10) + '...', {
        duration: 6000,
        icon: '✅'
      });

      // Refresh payment status after successful transaction
      setTimeout(() => {
        fetchPaymentDetails();
      }, 2000);
    } catch (error) {
      console.error('BNB transaction error:', error);
      if (error.code === 4001) {
        toast.error('Transaction rejected');
      } else {
        toast.error('Transaction failed: ' + error.message);
      }
    }
  };

  const openPaymentLink = (url) => {
    console.log('Opening payment link:', url);
    console.log('User agent:', navigator.userAgent);
    console.log('Payment network:', payment.network);

    try {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      // For Ethereum - use WalletConnect
      if (payment.network === 'ethereum') {
        handleWalletConnectPayment();
        return;
      }

      // For Bitcoin - use WalletConnect
      if (payment.network === 'bitcoin') {
        handleBitcoinPayment();
        return;
      }

      // For BNB - handle similar to Ethereum
      if (payment.network === 'bnb') {
        handleBnbPayment();
        return;
      }

      // For Solana on mobile/desktop (old code kept for backward compatibility)
      if (payment.network === 'solana' && isMobile) {
        console.log('Solana mobile payment - using solana: URI');
        window.location.href = url;

        toast.success('Choose your Solana wallet app', {
          icon: '📱',
          duration: 4000
        });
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

  const getNetworkLabel = (network) => {
    const labels = {
      solana: 'Solana Pay',
      bitcoin: 'Bitcoin',
      ethereum: 'Ethereum',
      bnb: 'BNB Smart Chain'
    };
    return labels[network] || 'Payment';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!payment) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <p className="text-gray-400">{t('dashboard.payment_details_page.not_found')}</p>
            <Link to="/payments" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
              {t('dashboard.payment_details_page.back_to_payments')}
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const StatusIcon = getStatusConfig()[payment.status]?.icon || Clock;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Link
          to="/payments"
          className="inline-flex items-center text-gray-400 hover:text-gray-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('dashboard.payment_details_page.back_button')}
        </Link>

        {/* Header */}
        <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700 p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <h1 className="text-2xl font-bold text-cyan-300 mb-2">{payment.label}</h1>
              <p className="text-gray-400">{payment.message || t('dashboard.payment_details_page.no_message')}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadInvoice}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                title={t('dashboard.payment_details_page.download_invoice') || 'Download Invoice'}
              >
                <Download className="h-4 w-4 mr-2" />
                <span className="font-medium">{t('dashboard.payment_details_page.download_invoice') || 'Invoice'}</span>
              </button>
              <div className={`inline-flex items-center px-3 py-1.5 rounded-lg border ${getStatusConfig()[payment.status]?.color || ''}`}>
                <StatusIcon className="h-4 w-4 mr-2" />
                <span className="font-medium">{getStatusConfig()[payment.status]?.label || payment.status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Details */}
          <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-cyan-300 mb-4">{t('dashboard.payment_details_page.payment_information')}</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <DollarSign className="h-5 w-5 text-gray-400 mt-0.5 mr-3" />
                <div className="flex-1">
                  <p className="text-sm text-gray-400">{t('dashboard.payment_details_page.amount')}</p>
                  <p className="text-lg font-semibold text-cyan-300">
                    {payment.amount} {payment.currency}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5 mr-3" />
                <div className="flex-1">
                  <p className="text-sm text-gray-400">{t('dashboard.payment_details_page.created')}</p>
                  <p className="text-white">{formatDate(payment.createdAt)}</p>
                </div>
              </div>

              {payment.status === 'COMPLETED' && payment.updatedAt && (
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-400">{t('dashboard.payment_details_page.completed')}</p>
                    <p className="text-white">{formatDate(payment.updatedAt)}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start">
                <Wallet className="h-5 w-5 text-gray-400 mt-0.5 mr-3" />
                <div className="flex-1">
                  <p className="text-sm text-gray-400">{t('dashboard.payment_details_page.recipient_address')}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-white font-mono text-sm break-all">
                      {payment.recipientAddress}
                    </p>
                    <button
                      onClick={() => copyToClipboard(payment.recipientAddress, t('dashboard.payment_details_page.address'))}
                      className="text-blue-600 hover:text-blue-700 flex-shrink-0"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {payment.transactionHash && (
                <div className="flex items-start">
                  <Hash className="h-5 w-5 text-gray-400 mt-0.5 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-400">{t('dashboard.payment_details_page.transaction_hash')}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-white font-mono text-sm break-all">
                        {payment.transactionHash}
                      </p>
                      <button
                        onClick={() => copyToClipboard(payment.transactionHash, t('dashboard.payment_details_page.transaction_hash'))}
                        className="text-blue-600 hover:text-blue-700 flex-shrink-0"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <a
                      href={`https://solscan.io/tx/${payment.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mt-2"
                    >
                      {t('dashboard.payment_details_page.view_on_explorer')}
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* QR Code & Payment URL */}
          <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-cyan-300 mb-4">
              {getNetworkLabel(payment.network)} {t('dashboard.payment_details_page.qr_code')}
            </h2>

            {qrCodeUrl && (
              <div className="flex flex-col items-center space-y-4">
                {/* BNB QR Code Instructions */}
                {payment.network === 'bnb' && (
                  <div className="w-full bg-yellow-900 bg-opacity-20 border border-yellow-600 rounded-lg p-3 mb-2">
                    <p className="text-sm text-yellow-200 text-center">
                      {t('dashboard.payment_details_page.bnb_instruction')}
                    </p>
                  </div>
                )}

                <div className="bg-white p-4 rounded-lg">
                  <img src={qrCodeUrl} alt="Payment QR Code" className="w-64 h-64" />
                </div>

                <div className="w-full">
                  <label className="block text-sm text-gray-400 mb-2">{t('dashboard.payment_details_page.payment_url')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={payment.solanaPayUrl}
                      readOnly
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm font-mono"
                    />
                    <button
                      onClick={() => copyToClipboard(payment.solanaPayUrl, t('dashboard.payment_details_page.payment_url'))}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      title={t('dashboard.payment_details_page.copy_url')}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {/* WalletConnect button for Ethereum and Bitcoin */}
                  {payment.network === 'ethereum' ? (
                    <>
                      {!ethConnected ? (
                        <>
                          <div className="w-full flex justify-center">
                            <appkit-button />
                          </div>
                          <div className="bg-blue-900 bg-opacity-30 border border-blue-500 rounded-lg p-3 text-center">
                            <p className="text-xs !text-black">
                              {t('dashboard.payment_details_page.connect_multi_wallets')}
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={handleWalletConnectPayment}
                            disabled={ethPending}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Wallet className="h-4 w-4 mr-2" />
                            {ethPending ? t('dashboard.payment_details_page.processing') : t('dashboard.payment_details_page.send_payment')}
                          </button>

                          <div className="bg-green-900 bg-opacity-30 border border-green-500 rounded-lg p-3 text-center">
                            <p className="text-xs text-green-300">
                              {t('dashboard.payment_details_page.wallet_connected_above')}
                            </p>
                          </div>
                        </>
                      )}
                    </>
                  ) : payment.network === 'bitcoin' ? (
                    <>
                      <button
                        onClick={handleBitcoinPayment}
                        className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center font-medium"
                      >
                        <Wallet className="h-4 w-4 mr-2" />
                        Open Bitcoin Wallet
                      </button>
                      <div className="bg-orange-900 bg-opacity-30 border border-orange-500 rounded-lg p-3 text-center">
                        <p className="text-xs text-orange-300">
                          Opens your Bitcoin wallet app with payment details pre-filled. Scan the QR code above if using a mobile wallet.
                        </p>
                      </div>
                    </>
                  ) : payment.network === 'bnb' ? (
                    <button
                      onClick={handleBnbPayment}
                      className="w-full px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center font-medium"
                    >
                      <Wallet className="h-4 w-4 mr-2" />
                      {t('dashboard.payment_details_page.pay_with_bnb')}
                    </button>
                  ) : (
                    /* For Solana - use existing method */
                    <button
                      onClick={() => openPaymentLink(payment.solanaPayUrl)}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-medium"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      {t('dashboard.payment_details_page.open_in_wallet')}
                    </button>
                  )}

                  <p className="text-xs text-gray-400 text-center">
                    {t('dashboard.payment_details_page.scan_qr_help')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Metadata */}
        {payment.metadata && Object.keys(payment.metadata).length > 0 && (
          <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-cyan-300 mb-4 flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              {t('dashboard.payment_details_page.additional_info')}
            </h2>
            <div className="bg-gray-700 rounded-lg p-4">
              <pre className="text-sm text-gray-300 overflow-x-auto">
                {JSON.stringify(payment.metadata, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
