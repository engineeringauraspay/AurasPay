"use client";

import { useState, useEffect } from "react";
import { type CryptoData } from "../config/smartInvest.config";

const COINGECKO_IDS = [
  "bitcoin",
  "ethereum",
  "solana",
  "binancecoin",
  "tron",
  "tether",
  "usd-coin",
];

const SYMBOL_MAP: Record<string, string> = {
  bitcoin:      "BTC",
  ethereum:     "ETH",
  solana:       "SOL",
  binancecoin:  "BNB",
  tron:         "TRX",
  tether:       "USDT",
  "usd-coin":   "USDC",
};

const LOGO_BG: Record<string, string> = {
  BTC:  "#F7931A",
  ETH:  "#627EEA",
  SOL:  "#9945FF",
  BNB:  "#F3BA2F",
  TRX:  "#FF0013",
  USDT: "#26A17B",
  USDC: "#2775CA",
};

interface CoinGeckoItem {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
}

function formatPrice(price: number): string {
  if (price >= 1000) return `$${price.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  if (price >= 1)    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  return `$${price.toFixed(4)}`;
}

function toCryptoData(item: CoinGeckoItem): CryptoData {
  const sym = SYMBOL_MAP[item.id] ?? item.symbol.toUpperCase();
  const pct = item.price_change_percentage_24h ?? 0;
  return {
    name:       item.name,
    symbol:     sym,
    price:      formatPrice(item.current_price),
    change:     `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
    isPositive: pct >= 0,
    imageUrl:   item.image,
    logo:       { icon: null, bgColor: LOGO_BG[sym] ?? "#6B7280", textColor: "#fff" },
  };
}

// Stablecoins tab filter
const STABLES = new Set(["USDT", "USDC"]);

export interface CryptoMarketData {
  byTab: Record<string, CryptoData[]>;
  isLoading: boolean;
  error: boolean;
}

export function useCryptoMarket(): CryptoMarketData {
  const [byTab, setByTab] = useState<Record<string, CryptoData[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const url =
      `https://api.coingecko.com/api/v3/coins/markets` +
      `?vs_currency=usd` +
      `&ids=${COINGECKO_IDS.join(",")}` +
      `&order=market_cap_desc` +
      `&per_page=10&page=1&sparkline=false&price_change_percentage=24h`;

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`CoinGecko ${r.status}`);
        return r.json() as Promise<CoinGeckoItem[]>;
      })
      .then((items) => {
        const coins = items.map(toCryptoData);
        setByTab({
          All:          coins.filter((c) => !STABLES.has(c.symbol)),
          "Layer 1":    coins.filter((c) => !STABLES.has(c.symbol)),
          Stablecoins:  coins.filter((c) =>  STABLES.has(c.symbol)),
        });
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return { byTab, isLoading, error };
}
