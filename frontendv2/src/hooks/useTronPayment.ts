"use client";

import { useState, useEffect, useCallback } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TronWeb = any;

declare global {
  interface Window {
    tronWeb?: TronWeb;
    tronLink?: { tronWeb?: TronWeb; request: (args: { method: string }) => Promise<{ code: number } | undefined> };
  }
}

export function useTronPayment() {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const getTronWeb = useCallback((): TronWeb | null => {
    if (typeof window === "undefined") return null;
    const tw = window.tronWeb || window.tronLink?.tronWeb;
    if (!tw) return null;
    if (tw.defaultAddress?.base58 || tw.ready) return tw;
    return null;
  }, []);

  useEffect(() => {
    const check = () => {
      const tw = getTronWeb();
      setIsConnected(!!tw);
      setAddress(tw?.defaultAddress?.base58 ?? null);
    };
    window.addEventListener("tronLink#initialized", check);
    check();
    const t = setTimeout(check, 500);
    return () => { window.removeEventListener("tronLink#initialized", check); clearTimeout(t); };
  }, [getTronWeb]);

  const connectWallet = async (): Promise<string | null> => {
    try {
      if (window.tronLink) {
        const res = await window.tronLink.request({ method: "tron_requestAccounts" });
        if (res !== undefined && res?.code !== 200) return null;
        for (let i = 0; i < 10; i++) {
          const tw = getTronWeb();
          if (tw?.defaultAddress?.base58) {
            setIsConnected(true);
            setAddress(tw.defaultAddress.base58);
            return tw.defaultAddress.base58;
          }
          await new Promise((r) => setTimeout(r, 100));
        }
        return null;
      }
      const tw = getTronWeb();
      if (tw) {
        setIsConnected(true);
        setAddress(tw.defaultAddress?.base58 ?? null);
        return tw.defaultAddress?.base58 ?? null;
      }
      return null;
    } catch {
      return null;
    }
  };

  const signAndBroadcastTx = async (unsignedTx: unknown): Promise<string> => {
    const tw = getTronWeb();
    if (!tw) throw new Error("TronLink not connected");
    setIsPending(true);
    try {
      const signed = await tw.trx.sign(unsignedTx);
      const broadcast = await tw.trx.sendRawTransaction(signed);
      const txId: string = broadcast?.txid || broadcast?.transaction?.txID;
      if (!txId) throw new Error("Transaction rejected or failed");
      return txId;
    } finally {
      setIsPending(false);
    }
  };

  return { isConnected, address, isPending, getTronWeb, connectWallet, signAndBroadcastTx };
}
