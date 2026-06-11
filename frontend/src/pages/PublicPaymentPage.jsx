import { useState, useEffect, useCallback, useRef } from 'react';
import QRCode from 'qrcode';
import { useParams } from 'react-router-dom';
import { paymentsAPI, solanaPayAPI, ethereumPayAPI, tronPayAPI, bnbPayAPI } from '../services/api';
import { useTronPayment } from '../hooks/useTronPayment';
import { Copy, ExternalLink, Wallet, Clock, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import paylogo from '../assets/paylogo.png';
import { useAccount, useSendTransaction, useSwitchChain } from 'wagmi';
import { useAppKit, useAppKitProvider, useAppKitAccount } from '@reown/appkit/react';
import { bsc } from '@reown/appkit/networks';
import { Transaction } from '@solana/web3.js';

// Network icons and colors
const networkConfig = {
  solana: {
    name: 'Solana',
    icon: '/solana-icon.svg',
    color: '#9945FF',
    bgColor: 'bg-purple-500/10',
    textColor: 'text-purple-400'
  },
  bitcoin: {
    name: 'Bitcoin',
    icon: '/bitcoin-icon.svg',
    color: '#F7931A',
    bgColor: 'bg-orange-500/10',
    textColor: 'text-orange-400'
  },
  ethereum: {
    name: 'Ethereum',
    icon: '/ethereum-icon.svg',
    color: '#627EEA',
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-400'
  },
  bnb: {
    name: 'BNB Chain',
    icon: '/bnb-icon.svg',
    color: '#F0B90B',
    bgColor: 'bg-yellow-500/10',
    textColor: 'text-yellow-400'
  },
  tron: {
    name: 'Tron',
    icon: '/tron-icon.svg',
    color: '#EF0027',
    bgColor: 'bg-red-500/10',
    textColor: 'text-red-400'
  }
};

// Status badge component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    PENDING: {
      icon: Clock,
      color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      label: 'Awaiting Payment'
    },
    COMPLETED: {
      icon: CheckCircle,
      color: 'bg-green-500/20 text-green-400 border-green-500/30',
      label: 'Completed'
    },
    EXPIRED: {
      icon: AlertCircle,
      color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      label: 'Expired'
    },
    FAILED: {
      icon: XCircle,
      color: 'bg-red-500/20 text-red-400 border-red-500/30',
      label: 'Failed'
    }
  };

  const config = statusConfig[status] || statusConfig.PENDING;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${config.color}`}>
      <Icon className="w-4 h-4" />
      {config.label}
    </span>
  );
};

export default function PublicPaymentPage() {
  const { publicId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Ethereum wallet state ──────────────────────────────────────────────────
  const { address: ethAddress, isConnected: ethConnected } = useAccount();
  const { sendTransactionAsync } = useSendTransaction();
  const { switchChainAsync } = useSwitchChain();
  const { open: openWalletModal } = useAppKit();

  // ETH payment UI state
  const [ethPaying, setEthPaying]     = useState(false);
  const [ethTxHash, setEthTxHash]     = useState(null);
  const [payStep, setPayStep]         = useState('idle');

  // BNB payment UI state
  const [bnbPaying, setBnbPaying]     = useState(false);
  const [bnbTxHash, setBnbTxHash]     = useState(null);
  const [bnbStep, setBnbStep]         = useState('idle');

  // Solana wallet state
  const { walletProvider: solanaWalletProvider } = useAppKitProvider('solana');
  const { address: solanaAddress, isConnected: solanaConnected } = useAppKitAccount({ namespace: 'solana' });
  const [solanaPaying, setSolanaPaying] = useState(false);
  const [solanaTxSig, setSolanaTxSig]   = useState(null);
  const pendingSolanaRef = useRef(false);

  // QR code for Tron payments — generated client-side so the stored DB value is never used
  const [tronQR, setTronQR] = useState(null);

  // ── Tron wallet state ──────────────────────────────────────────────────────
  const {
    isConnected: tronConnected,
    address: tronAddress,
    getTronWeb,
    connectWallet: connectTronWallet,
    signAndBroadcastTx,
    sendContractTRXPayment,
    sendContractUSDTPayment,
  } = useTronPayment();

  const [tronPaying, setTronPaying]   = useState(false);
  const [tronTxId, setTronTxId]       = useState(null);
  const [tronStep, setTronStep]       = useState('idle');
  const pendingPayRef = useRef(false);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        setLoading(true);
        const response = await paymentsAPI.getPublicPayment(publicId);
        setPayment(response.data.data.payment);
      } catch (err) {
        console.error('Error fetching payment:', err);
        if (err.response?.status === 404) {
          setError('Payment not found');
        } else if (err.response?.status === 400) {
          setError('Invalid payment link');
        } else {
          setError('Failed to load payment details');
        }
      } finally {
        setLoading(false);
      }
    };

    if (publicId) {
      fetchPayment();
    }
  }, [publicId]);

  // Always generate the Tron QR from the live page URL so stale DB values are ignored
  useEffect(() => {
    if (!payment || payment.network !== 'tron') return;
    const pageUrl = `${window.location.origin}/pay/${payment.publicId}`;
    QRCode.toDataURL(pageUrl, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: { dark: '#000000', light: '#FFFFFF' },
      width: 256,
    }).then(setTronQR).catch(console.error);
  }, [payment]);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const openInWallet = () => {
    if (!payment?.solanaPayUrl) return;

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    if (isMobile) {
      window.location.href = payment.solanaPayUrl;
    } else {
      // Desktop: try iframe method for Solana, or show instructions
      if (payment.network === 'solana') {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = payment.solanaPayUrl;
        document.body.appendChild(iframe);
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1000);
        toast.success('Opening wallet...', { icon: '🔓' });
      } else {
        toast('Scan the QR code with your mobile wallet', { icon: '📱' });
      }
    }
  };

  // Poll until payment is marked COMPLETED by the monitor (max 3 min)
  const pollForCompletion = useCallback(async () => {
    const MAX_POLLS = 36; // 36 × 5 s = 3 min
    for (let i = 0; i < MAX_POLLS; i++) {
      await new Promise(r => setTimeout(r, 5000));
      try {
        const res = await paymentsAPI.getPublicPayment(publicId);
        const p = res.data.data.payment;
        if (p.status === 'COMPLETED' || p.status === 'EXPIRED' || p.status === 'FAILED') {
          setPayment(p);
          setPayStep('done');
          return;
        }
      } catch { /* ignore transient errors */ }
    }
  }, [publicId]);

  // Auto-trigger payment after wallet connects
  useEffect(() => {
    if (ethConnected && pendingPayRef.current) {
      pendingPayRef.current = false;
      executePayment();
    }
  }, [ethConnected]);

  // Core payment logic (called directly when connected, or after connect)
  const executePayment = useCallback(async () => {
    if (!ethAddress) return;
    setEthPaying(true);
    try {
      const res = await ethereumPayAPI.buildTransaction(payment.publicId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;

      if (!requiresApproval && transaction) {
        setPayStep('splitting');
        const hash = await sendTransactionAsync({
          to:    transaction.to,
          value: BigInt(transaction.value),
          data:  transaction.data,
          gas:   transaction.gas ? BigInt(transaction.gas) : undefined,
        });
        setEthTxHash(hash);
        toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
        await pollForCompletion();
        return;
      }

      if (requiresApproval && steps?.length === 2) {
        const [approveStep, splitStep] = steps;

        setPayStep('approving');
        toast('Step 1 of 2: Approving token spend...', { icon: '🔑', duration: 4000 });
        await sendTransactionAsync({
          to:    approveStep.to,
          value: BigInt(0),
          data:  approveStep.data,
          gas:   approveStep.gas ? BigInt(approveStep.gas) : undefined,
        });

        setPayStep('splitting');
        toast('Step 2 of 2: Sending payment...', { icon: '💸', duration: 4000 });
        const hash = await sendTransactionAsync({
          to:    splitStep.to,
          value: BigInt(0),
          data:  splitStep.data,
          gas:   splitStep.gas ? BigInt(splitStep.gas) : undefined,
        });
        setEthTxHash(hash);
        toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
        await pollForCompletion();
        return;
      }

      toast.error('Unexpected response from payment server');
    } catch (err) {
      if (err.message?.includes('User rejected') || err.message?.includes('User denied') || err.code === 4001) {
        toast.error('Transaction rejected');
      } else if (err.message?.includes('insufficient funds')) {
        toast.error('Insufficient funds (remember gas fees are paid in ETH)');
      } else {
        toast.error(`Payment failed: ${err.message || 'Unknown error'}`);
      }
      console.error('Ethereum payment error:', err);
    } finally {
      setEthPaying(false);
      if (payStep !== 'done') setPayStep('idle');
    }
  }, [ethAddress, payment, sendTransactionAsync, pollForCompletion, payStep]);

  // Main Ethereum payment handler
  const handleEthereumPayment = () => {
    if (!ethConnected) {
      pendingPayRef.current = true;
      openWalletModal();
      return;
    }
    executePayment();
  };

  // ── BNB payment handler ───────────────────────────────────────────────────
  const pendingBnbRef = useRef(false);

  useEffect(() => {
    if (ethConnected && pendingBnbRef.current) {
      pendingBnbRef.current = false;
      executeBnbPayment();
    }
  }, [ethConnected]);

  const executeBnbPayment = useCallback(async () => {
    if (!ethAddress) return;
    setBnbPaying(true);
    try {
      const res = await bnbPayAPI.buildTransaction(payment.publicId, ethAddress);
      const { requiresApproval, transaction, steps } = res.data;

      // Switch to BSC before sending — same pattern as useWalletConnectPayment.sendBnbPayment
      // Do NOT pass chainId to sendTransactionAsync (causes viem "chain: undefined" error)
      await switchChainAsync({ chainId: bsc.id });

      if (!requiresApproval && transaction) {
        setBnbStep('splitting');
        const hash = await sendTransactionAsync({
          to:    transaction.to,
          value: BigInt(transaction.value),
          data:  transaction.data,
          gas:   transaction.gas ? BigInt(transaction.gas) : undefined,
        });
        setBnbTxHash(hash);
        toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
        if (hash) await bnbPayAPI.confirmTransaction(payment.publicId, hash).catch(() => {});
        await pollForCompletion();
        return;
      }

      if (requiresApproval && steps?.length === 2) {
        const [approveStep, splitStep] = steps;

        setBnbStep('approving');
        toast('Step 1 of 2: Approving token spend...', { icon: '🔑', duration: 4000 });
        await sendTransactionAsync({
          to:    approveStep.to,
          value: BigInt(0),
          data:  approveStep.data,
          gas:   approveStep.gas ? BigInt(approveStep.gas) : undefined,
        });

        setBnbStep('splitting');
        toast('Step 2 of 2: Sending payment...', { icon: '💸', duration: 4000 });
        const hash = await sendTransactionAsync({
          to:    splitStep.to,
          value: BigInt(0),
          data:  splitStep.data,
          gas:   splitStep.gas ? BigInt(splitStep.gas) : undefined,
        });
        setBnbTxHash(hash);
        toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
        if (hash) await bnbPayAPI.confirmTransaction(payment.publicId, hash).catch(() => {});
        await pollForCompletion();
        return;
      }

      toast.error('Unexpected response from payment server');
    } catch (err) {
      if (err.message?.includes('User rejected') || err.message?.includes('User denied') || err.code === 4001) {
        toast.error('Transaction rejected');
      } else if (err.message?.includes('insufficient funds')) {
        toast.error('Insufficient BNB balance (gas fees are paid in BNB)');
      } else {
        toast.error(`Payment failed: ${err.message || 'Unknown error'}`);
      }
      console.error('BNB payment error:', err);
    } finally {
      setBnbPaying(false);
      if (bnbStep !== 'done') setBnbStep('idle');
    }
  }, [ethAddress, payment, sendTransactionAsync, switchChainAsync, pollForCompletion, bnbStep]);

  const handleBnbPayment = () => {
    if (!ethConnected) {
      pendingBnbRef.current = true;
      openWalletModal();
      return;
    }
    executeBnbPayment();
  };

  // ── Solana payment handler ────────────────────────────────────────────────
  const pendingSolanaRef2 = pendingSolanaRef; // alias to avoid lint warning

  useEffect(() => {
    if (solanaConnected && pendingSolanaRef.current) {
      pendingSolanaRef.current = false;
      executeSolanaPayment();
    }
  }, [solanaConnected]);

  const executeSolanaPayment = useCallback(async () => {
    if (!solanaAddress || !solanaWalletProvider) return;
    setSolanaPaying(true);
    try {
      const res = await solanaPayAPI.buildTransaction(payment.publicId, solanaAddress);
      const { transaction: base64Tx } = res.data;

      const txBytes = Uint8Array.from(atob(base64Tx), c => c.charCodeAt(0));
      const transaction = Transaction.from(txBytes);

      const signature = await solanaWalletProvider.signAndSendTransaction(transaction);
      setSolanaTxSig(typeof signature === 'string' ? signature : signature?.signature || '');
      toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
      await pollForCompletion();
    } catch (err) {
      if (err.message?.includes('User rejected') || err.message?.includes('User denied') || err.code === 4001) {
        toast.error('Transaction rejected');
      } else if (err.message?.includes('insufficient')) {
        toast.error('Insufficient SOL balance (remember SOL is needed for fees)');
      } else {
        toast.error(`Payment failed: ${err.message || 'Unknown error'}`);
      }
      console.error('Solana payment error:', err);
    } finally {
      setSolanaPaying(false);
    }
  }, [solanaAddress, solanaWalletProvider, payment, pollForCompletion]);

  const handleSolanaPayment = () => {
    if (!solanaConnected) {
      pendingSolanaRef.current = true;
      openWalletModal({ namespace: 'solana' });
      return;
    }
    executeSolanaPayment();
  };

  // ── Mobile deep-link helpers ───────────────────────────────────────────────
  const isMobileBrowser = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const currentPageUrl  = window.location.href;

  // Finish a TRX or USDT payment after the last tx is broadcast
  const finishTronPayment = async (txId) => {
    setTronTxId(txId);
    toast.success('Payment sent! Confirming on-chain...', { icon: '✅', duration: 5000 });
    try {
      const confirmRes = await tronPayAPI.confirmTransaction(payment.publicId, txId);
      if (confirmRes.data?.confirmed) {
        const statusRes = await paymentsAPI.getPublicPayment(publicId);
        setPayment(statusRes.data.data.payment);
        setTronStep('done');
        return;
      }
    } catch { /* fall through to polling */ }
    await pollForCompletion();
    setTronStep('done');
  };

  // ── Tron payment handler ───────────────────────────────────────────────────
  const handleTronPayment = async () => {
    // connectTronWallet returns the address directly (avoids stale React state)
    let senderAddress = tronAddress;
    if (!tronConnected) {
      senderAddress = await connectTronWallet();
      if (!senderAddress) return;
    }
    // Always read the freshest address from the injected provider
    senderAddress = getTronWeb()?.defaultAddress?.base58 || senderAddress;
    if (!senderAddress) {
      toast.error('Could not read wallet address — please unlock TronLink');
      return;
    }
    setTronPaying(true);
    try {
      const res = await tronPayAPI.buildTransaction(payment.publicId, senderAddress);
      const { requiresApproval, unsignedTransaction, unsignedTransactions } = res.data;

      // ── TRX: sign + broadcast pre-built unsigned tx (no transactionBuilder call) ──
      if (!requiresApproval && unsignedTransaction) {
        setTronStep('splitting');
        toast(`Confirm ${payment.amount} ${payment.currency} in TronLink`, { icon: 'ℹ️', duration: 6000 });
        const txId = await signAndBroadcastTx(unsignedTransaction);
        await finishTronPayment(txId);
        return;
      }

      // ── USDT: approve then split — both txs pre-built server-side ─────────
      if (requiresApproval && unsignedTransactions?.length === 2) {
        setTronStep('approving');
        toast('Step 1 of 2: Approving USDT spend...', { icon: '🔑', duration: 4000 });
        await signAndBroadcastTx(unsignedTransactions[0].transaction);
        setTronStep('splitting');
        toast('Step 2 of 2: Sending payment...', { icon: '💸', duration: 4000 });
        const splitTxId = await signAndBroadcastTx(unsignedTransactions[1].transaction);
        await finishTronPayment(splitTxId);
        return;
      }

      toast.error('Unexpected response from payment server');
    } catch (err) {
      if (err.message?.includes('already pending')) {
        toast.error('TronLink has a pending request — open TronLink, complete or reject it, then try again', { duration: 6000 });
      } else if (err.message?.includes('Rejected') || err.message?.includes('declined') || err.code === 4001) {
        toast.error('Transaction rejected');
      } else if (err.message?.includes('balance')) {
        toast.error('Insufficient TRX balance');
      } else {
        toast.error(`Payment failed: ${err.message || 'Unknown error'}`);
      }
      console.error('Tron payment error:', err);
    } finally {
      setTronPaying(false);
      if (tronStep !== 'done') setTronStep('idle');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading payment...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{error}</h1>
          <p className="text-gray-400">
            The payment link you're looking for doesn't exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  const network = networkConfig[payment?.network] || { name: payment?.network || 'Unknown', color: '#6B7280', bgColor: 'bg-gray-500/10', textColor: 'text-gray-400' };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/95 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={paylogo}
              alt="AURAS Pay"
              className="h-auto w-[56px] sm:w-[72px] lg:w-[96px]"
            />
          </div>
          <StatusBadge status={payment?.status} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

          {/* Left Column - Payment Details */}
          <div className="space-y-8">
            {/* Network Badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${network.bgColor} border border-gray-700`}>
              <div
                className="w-5 h-5 rounded-full"
                style={{ backgroundColor: network.color }}
              />
              <span className={`font-medium ${network.textColor}`}>{network.name}</span>
            </div>

            {/* Amount Display */}
            <div>
              <p className="text-gray-400 text-sm mb-2">Amount Due</p>
              {payment?.fiatAmount && (
                <p className="text-2xl sm:text-3xl font-bold text-white mb-1">
                  {Number(payment.fiatAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {payment.fiatCurrency}
                </p>
              )}
              <div className="break-all overflow-hidden">
                <span className={`font-bold text-white ${payment?.fiatAmount ? 'text-xl sm:text-2xl text-gray-300' : 'text-3xl sm:text-4xl lg:text-5xl'}`}>
                  {payment?.amount}
                </span>
                <span className={`font-medium ml-2 ${payment?.fiatAmount ? 'text-base text-gray-400' : 'text-xl sm:text-2xl text-gray-400'}`}>
                  {payment?.currency}
                </span>
              </div>
              {payment?.fiatAmount && (
                <p className="text-xs text-gray-500 mt-1">Converted at time of creation</p>
              )}
            </div>

            {/* Payment Details Card */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 space-y-5">
              {payment?.label && (
                <div>
                  <p className="text-gray-400 text-sm">Label</p>
                  <p className="text-white font-medium">{payment.label}</p>
                </div>
              )}

              {payment?.message && (
                <div>
                  <p className="text-gray-400 text-sm">Message</p>
                  <p className="text-white">{payment.message}</p>
                </div>
              )}

              <div>
                <p className="text-gray-400 text-sm">Created</p>
                <p className="text-white">{formatDate(payment?.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Right Column - QR Code & Actions */}
          <div className="flex flex-col gap-6 lg:gap-8">
            {/* QR Code — order 2 on mobile, 1 on desktop */}
            <div className="order-2 lg:order-1 bg-white rounded-2xl p-4 sm:p-6 text-center shadow-xl">
              {(payment?.network === 'tron' ? tronQR : payment?.qrCodeData) ? (
                <img
                  src={payment.network === 'tron' ? tronQR : payment.qrCodeData}
                  alt="Payment QR Code"
                  className="w-full max-w-[288px] aspect-square mx-auto"
                />
              ) : (
                <div className="w-full max-w-[288px] aspect-square mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">QR Code unavailable</p>
                </div>
              )}
              <p className="text-gray-600 text-sm mt-4 font-medium">
                {payment?.network === 'tron'
                  ? 'Scan with TronLink scanner → opens payment in TronLink browser'
                  : `Scan with your ${network.name} wallet`}
              </p>
            </div>

            {/* Payment URL — order 3 on mobile, 2 on desktop */}
            <div className="order-3 lg:order-2 bg-gray-800/50 border border-gray-700 rounded-xl p-5">
              <label className="text-gray-400 text-sm block mb-3 font-medium">Payment URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={payment?.solanaPayUrl || ''}
                  readOnly
                  className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-300 text-sm font-mono overflow-hidden text-ellipsis"
                />
                <button
                  onClick={() => copyToClipboard(payment?.solanaPayUrl, 'Payment URL')}
                  className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons — order 1 on mobile, 3 on desktop */}
            <div className="order-1 lg:order-3">
            {payment?.status === 'PENDING' && payment?.network === 'ethereum' ? (
              <div className="space-y-4">
                {/* Wallet connection status */}
                {ethConnected && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-green-400 text-xs font-mono truncate">{ethAddress}</span>
                  </div>
                )}

                {/* Step progress for token payments */}
                {payStep === 'approving' && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
                    <div>
                      <p className="text-blue-400 text-sm font-medium">Step 1 of 2 — Approving token spend</p>
                      <p className="text-blue-400/70 text-xs">Confirm in your wallet</p>
                    </div>
                  </div>
                )}
                {payStep === 'splitting' && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
                    <div>
                      <p className="text-blue-400 text-sm font-medium">
                        {payment.currency === 'ETH' ? 'Sending payment' : 'Step 2 of 2 — Sending payment'}
                      </p>
                      <p className="text-blue-400/70 text-xs">Confirm in your wallet</p>
                    </div>
                  </div>
                )}

                {/* Pay button */}
                <button
                  onClick={handleEthereumPayment}
                  disabled={ethPaying}
                  className="w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                  style={{ backgroundColor: network.color }}
                >
                  {ethPaying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : ethConnected ? (
                    <>
                      <Wallet className="w-5 h-5" />
                      Pay {payment.amount} {payment.currency}
                    </>
                  ) : (
                    <>
                      <Wallet className="w-5 h-5" />
                      Connect Wallet to Pay
                    </>
                  )}
                </button>

                {/* Token 2-tx explanation */}
                {(payment.currency === 'USDC' || payment.currency === 'USDT') && payStep === 'idle' && (
                  <p className="text-center text-gray-500 text-xs">
                    Requires 2 wallet confirmations — token approval, then payment
                  </p>
                )}

                {/* Gas note */}
                {payStep === 'idle' && (
                  <p className="text-center text-gray-400 text-sm">
                    Gas fees paid by you in ETH &middot; 99% reaches the merchant instantly
                  </p>
                )}

                {/* Tx hash after broadcast */}
                {ethTxHash && (
                  <a
                    href={`https://${process.env.VITE_ETH_NETWORK === 'mainnet' ? '' : 'sepolia.'}etherscan.io/tx/${ethTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View on Etherscan
                  </a>
                )}
              </div>
            ) : payment?.status === 'PENDING' && payment?.network === 'tron' ? (
              <div className="space-y-4">

                {/* ── Mobile: no injected tronWeb — guide user to use TronLink scanner ── */}
                {isMobileBrowser && !tronConnected && tronStep === 'idle' && (
                  <div className="space-y-3">
                    {/* Primary: scan QR with TronLink (works like Solana Pay / Phantom) */}
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm text-gray-300 space-y-2">
                      <p className="text-red-400 font-semibold text-sm">Pay with TronLink scanner</p>
                      <p className="text-gray-400 text-xs">Open TronLink → tap the scan icon → scan the QR code above. TronLink will show the transaction to sign — no browser needed.</p>
                    </div>

                    {/* Fallback: copy URL and paste in TronLink DApp browser */}
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(currentPageUrl);
                        toast.success('Link copied! Open TronLink → Discover → paste in the address bar', { duration: 6000 });
                      }}
                      className="w-full py-3 rounded-xl font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />Or copy link → open in TronLink browser
                    </button>
                  </div>
                )}

                {/* ── Desktop or inside wallet browser ───────────────────── */}
                {(!isMobileBrowser || tronConnected || tronStep !== 'idle') && (
                  <>
                    {tronConnected && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-400" />
                        <span className="text-red-400 text-xs font-mono truncate">{tronAddress}</span>
                      </div>
                    )}
                    {tronStep === 'approving' && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                        <Loader2 className="w-4 h-4 text-red-400 animate-spin flex-shrink-0" />
                        <div>
                          <p className="text-red-400 text-sm font-medium">Step 1 of 2 — Approving USDT</p>
                          <p className="text-red-400/70 text-xs">Confirm in TronLink</p>
                        </div>
                      </div>
                    )}
                    {tronStep === 'splitting' && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                        <Loader2 className="w-4 h-4 text-red-400 animate-spin flex-shrink-0" />
                        <div>
                          <p className="text-red-400 text-sm font-medium">
                            {tronTxId ? 'Confirming on-chain...' : 'Sending payment'}
                          </p>
                          <p className="text-red-400/70 text-xs">
                            {tronTxId ? 'Please wait' : 'Confirm in TronLink'}
                          </p>
                        </div>
                      </div>
                    )}
                    <button
                      onClick={handleTronPayment}
                      disabled={tronPaying}
                      className="w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                      style={{ backgroundColor: network.color }}
                    >
                      {tronPaying ? (
                        <><Loader2 className="w-5 h-5 animate-spin" />Processing...</>
                      ) : tronConnected ? (
                        <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</>
                      ) : (
                        <><Wallet className="w-5 h-5" />Pay with TronLink</>
                      )}
                    </button>
                    {tronTxId && (
                      <a href={`https://tronscan.org/#/transaction/${tronTxId}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors">
                        <ExternalLink className="w-4 h-4" />View on Tronscan
                      </a>
                    )}
                    {tronStep === 'idle' && (
                      <p className="text-center text-gray-400 text-sm">
                        99% reaches the merchant &middot; 1% platform fee
                      </p>
                    )}
                  </>
                )}
              </div>
            ) : payment?.status === 'PENDING' && payment?.network === 'bnb' ? (
              <div className="space-y-4">
                {ethConnected && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400" />
                    <span className="text-yellow-400 text-xs font-mono truncate">{ethAddress}</span>
                  </div>
                )}
                {bnbStep === 'approving' && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-yellow-400 animate-spin flex-shrink-0" />
                    <div>
                      <p className="text-yellow-400 text-sm font-medium">Step 1 of 2 — Approving token spend</p>
                      <p className="text-yellow-400/70 text-xs">Confirm in your wallet</p>
                    </div>
                  </div>
                )}
                {bnbStep === 'splitting' && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-yellow-400 animate-spin flex-shrink-0" />
                    <div>
                      <p className="text-yellow-400 text-sm font-medium">
                        {payment.currency === 'BNB' ? 'Sending payment' : 'Step 2 of 2 — Sending payment'}
                      </p>
                      <p className="text-yellow-400/70 text-xs">Confirm in your wallet</p>
                    </div>
                  </div>
                )}
                <button
                  onClick={handleBnbPayment}
                  disabled={bnbPaying}
                  className="w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                  style={{ backgroundColor: network.color }}
                >
                  {bnbPaying ? (
                    <><Loader2 className="w-5 h-5 animate-spin" />Processing...</>
                  ) : ethConnected ? (
                    <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</>
                  ) : (
                    <><Wallet className="w-5 h-5" />Connect Wallet to Pay</>
                  )}
                </button>
                {bnbTxHash && (
                  <a
                    href={`https://bscscan.com/tx/${bnbTxHash}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />View on BscScan
                  </a>
                )}
                {bnbStep === 'idle' && (
                  <p className="text-center text-gray-400 text-sm">
                    Gas fees paid in BNB &middot; 99% reaches the merchant instantly
                  </p>
                )}
                {(payment.currency === 'USDC' || payment.currency === 'USDT') && bnbStep === 'idle' && (
                  <p className="text-center text-gray-500 text-xs">
                    Requires 2 wallet confirmations — token approval, then payment
                  </p>
                )}
              </div>
            ) : payment?.status === 'PENDING' && payment?.network === 'solana' ? (
              <div className="space-y-4">
                {/* Connected wallet badge */}
                {solanaConnected && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                    <span className="text-purple-400 text-xs font-mono truncate">{solanaAddress}</span>
                  </div>
                )}

                {/* Pay button */}
                <button
                  onClick={handleSolanaPayment}
                  disabled={solanaPaying}
                  className="w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                  style={{ backgroundColor: network.color }}
                >
                  {solanaPaying ? (
                    <><Loader2 className="w-5 h-5 animate-spin" />Processing...</>
                  ) : solanaConnected ? (
                    <><Wallet className="w-5 h-5" />Pay {payment.amount} {payment.currency}</>
                  ) : (
                    <><Wallet className="w-5 h-5" />Connect Wallet to Pay</>
                  )}
                </button>

                {/* Tx signature link */}
                {solanaTxSig && (
                  <a
                    href={`https://solscan.io/tx/${solanaTxSig}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-purple-400 hover:text-purple-300 text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />View on Solscan
                  </a>
                )}

                <p className="text-center text-gray-400 text-sm">
                  Or scan the QR code with Phantom / Backpack / Solflare
                </p>
                <p className="text-center text-gray-400 text-sm">
                  99% reaches the merchant &middot; 1% platform fee
                </p>
              </div>
            ) : payment?.status === 'PENDING' && (
              <div className="space-y-4">
                <button
                  onClick={openInWallet}
                  className="w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  style={{ backgroundColor: network.color }}
                >
                  <Wallet className="w-5 h-5" />
                  Open in Wallet
                </button>

                <p className="text-center text-gray-400 text-sm">
                  Or scan the QR code above with your mobile wallet
                </p>
              </div>
            )}

            {payment?.status === 'COMPLETED' && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p className="text-green-400 font-semibold text-lg">Payment Completed</p>
                <p className="text-gray-400 text-sm mt-2">Thank you for your payment</p>
              </div>
            )}

            {payment?.status === 'EXPIRED' && (
              <div className="bg-gray-500/10 border border-gray-500/30 rounded-xl p-6 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-400 font-semibold text-lg">Payment Expired</p>
                <p className="text-gray-500 text-sm mt-2">This payment link is no longer valid</p>
              </div>
            )}

            {payment?.status === 'FAILED' && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
                <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                <p className="text-red-400 font-semibold text-lg">Payment Failed</p>
                <p className="text-gray-400 text-sm mt-2">Please contact the merchant for assistance</p>
              </div>
            )}
            </div>{/* end action buttons order wrapper */}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-auto bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <p className="text-gray-500 text-sm">
            Powered by{' '}
            <a
              href="https://auraspay.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
            >
              AURAS Pay
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
