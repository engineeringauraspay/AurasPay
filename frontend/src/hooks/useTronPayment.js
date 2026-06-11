import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const USDT_TRC20_CONTRACT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';

export const useTronPayment = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress]         = useState(null);
  const [isPending, setIsPending]     = useState(false);

  // Returns the injected tronWeb regardless of the `ready` flag —
  // Trust Wallet DApp browser and newer TronLink versions don't always set `ready`.
  const getTronWeb = useCallback(() => {
    const tw = window.tronWeb || window.tronLink?.tronWeb;
    if (!tw) return null;
    // Accept if we have a base58 address, OR if `ready` is explicitly true
    if (tw.defaultAddress?.base58 || tw.ready) return tw;
    return null;
  }, []);

  useEffect(() => {
    const check = () => {
      const tw = getTronWeb();
      if (tw) {
        setIsConnected(true);
        setAddress(tw.defaultAddress?.base58 || null);
      } else {
        setIsConnected(false);
        setAddress(null);
      }
    };
    window.addEventListener('tronLink#initialized', check);
    // Poll briefly on mount — TronLink injects asynchronously
    check();
    const timer = setTimeout(check, 500);
    return () => {
      window.removeEventListener('tronLink#initialized', check);
      clearTimeout(timer);
    };
  }, [getTronWeb]);

  // Returns the connected address on success, null on failure
  const connectWallet = async () => {
    try {
      if (window.tronLink) {
        const res = await window.tronLink.request({ method: 'tron_requestAccounts' });
        // Some TronLink versions: res === undefined (auto-approved)
        // Others: { code: 200 } or { code: 4000/4001 }
        if (res !== undefined && res?.code !== 200) {
          if (res?.code === 4001) {
            toast.error('Connection rejected — please approve TronLink');
          } else {
            toast.error('Please unlock TronLink and try again');
          }
          return null;
        }
        // Wait up to 1 s for tronWeb.defaultAddress to populate
        for (let i = 0; i < 10; i++) {
          const tw = getTronWeb();
          if (tw?.defaultAddress?.base58) {
            setIsConnected(true);
            setAddress(tw.defaultAddress.base58);
            return tw.defaultAddress.base58;
          }
          await new Promise(r => setTimeout(r, 100));
        }
        toast.error('TronLink connected but address not available — try refreshing');
        return null;
      }
      // Trust Wallet DApp browser / other injected tronWeb
      const tw = getTronWeb();
      if (tw) {
        setIsConnected(true);
        setAddress(tw.defaultAddress?.base58 || null);
        return tw.defaultAddress?.base58 || null;
      }
      toast.error('TronLink not detected — install TronLink or use Trust Wallet browser');
      return null;
    } catch (err) {
      console.error('TronLink connect error:', err);
      toast.error('Failed to connect: ' + err.message);
      return null;
    }
  };

  const triggerContract = async (step) => {
    const tw = getTronWeb();
    if (!tw) throw new Error('TronLink not connected');

    const { contractAddress, functionSelector, parameters, feeLimit } = step;
    // Force to integer — Prisma Decimal or JSON string can arrive as non-number
    const callValue = Math.round(Number(step.callValue) || 0);

    console.log('[TronLink] triggerContract', { functionSelector, callValue, callValueTRX: callValue / 1e6 });

    const { transaction, result } = await tw.transactionBuilder.triggerSmartContract(
      contractAddress,
      functionSelector,
      { callValue, feeLimit: Math.round(Number(feeLimit) || 100_000_000) },
      parameters || [],
      tw.defaultAddress.hex
    );

    if (!result?.result) {
      throw new Error('Failed to build transaction: ' + JSON.stringify(result));
    }

    const signed    = await tw.trx.sign(transaction);
    const broadcast = await tw.trx.sendRawTransaction(signed);
    const txId      = broadcast?.txid || broadcast?.transaction?.txID;

    if (!txId) throw new Error('Broadcast failed: ' + JSON.stringify(broadcast));
    return txId;
  };

  // Sign and broadcast a pre-built unsigned transaction (built server-side).
  // Only calls trx.sign (local key op) and trx.sendRawTransaction (broadcast) —
  // no HTTP to TronGrid from the client, so no "external request error" in TronLink mobile.
  const signAndBroadcastTx = async (unsignedTx) => {
    const tw = getTronWeb();
    if (!tw) throw new Error('TronLink not connected');
    setIsPending(true);
    try {
      const signedTx  = await tw.trx.sign(unsignedTx);
      const broadcast = await tw.trx.sendRawTransaction(signedTx);
      const txId = broadcast?.txid || broadcast?.transaction?.txID;
      if (!txId) throw new Error('Transaction rejected or failed');
      return txId;
    } finally {
      setIsPending(false);
    }
  };

  const sendContractTRXPayment = async (txParams) => {
    const tw = getTronWeb();
    if (!tw) throw new Error('TronLink not connected');
    setIsPending(true);
    try {
      return await triggerContract(txParams);
    } finally {
      setIsPending(false);
    }
  };

  const sendContractUSDTPayment = async (steps) => {
    const tw = getTronWeb();
    if (!tw) throw new Error('TronLink not connected');
    setIsPending(true);
    try {
      const [approveStep, splitStep] = steps;
      await triggerContract(approveStep);
      return await triggerContract(splitStep);
    } finally {
      setIsPending(false);
    }
  };

  return {
    isConnected,
    address,
    isPending,
    getTronWeb,
    connectWallet,
    signAndBroadcastTx,
    sendContractTRXPayment,
    sendContractUSDTPayment,
  };
};
