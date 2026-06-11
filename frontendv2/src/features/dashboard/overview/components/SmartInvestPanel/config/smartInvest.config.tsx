import { ReactNode } from "react";

export interface CryptoLogo {
  icon: ReactNode | null;
  bgColor: string;
  textColor: string;
}

export interface CryptoData {
  name: string;
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
  logo: CryptoLogo;
  imageUrl?: string; // official logo from CoinGecko
}

// SVG coin icons inline — no external deps
const BtcIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M13.5 8.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5H11V8.5h2.5zm.5 4.5c.83 0 1.5.67 1.5 1.5S14.83 16 14 16h-3v-3h3zm-5-7H8v12h1V6zM7 5h7.5a3 3 0 012.45 4.73A3.5 3.5 0 0115 17.5H7V5z"/>
  </svg>
);

const EthIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12 1.5L5 12.5l7 4 7-4L12 1.5zm0 2.8l4.8 8.1L12 14.9 7.2 12.4 12 4.3zM5 13.7l7 9.8 7-9.8-7 3.9-7-3.9z"/>
  </svg>
);

const SolIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M4.5 16.5h15a.5.5 0 010 1h-15a.5.5 0 010-1zm0-5h12a.5.5 0 010 1h-12a.5.5 0 010-1zm0-5h15a.5.5 0 010 1h-15a.5.5 0 010-1z"/>
  </svg>
);

const BnbIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12 2L9 5H7l-3 3 3 3h2l3 3 3-3h2l3-3-3-3h-2L12 2zm0 4l1 1-1 1-1-1 1-1zM7 9l1 1-1 1-1-1 1-1zm10 0l1 1-1 1-1-1 1-1zm-5 5l1 1-1 1-1-1 1-1z"/>
  </svg>
);

const TrxIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12 2l9 5-9 5-9-5 9-5zm0 10l9-5v8l-9 5-9-5V7l9 5z"/>
  </svg>
);

const UsdtIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M8 8h8v2h-3v6h-2v-6H8V8zm4 3c2.5 0 4 .7 4 1.5S14.5 14 12 14s-4-.7-4-1.5S9.5 11 12 11z"/>
  </svg>
);

const UsdcIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M15 9.5A3.5 3.5 0 0112 8a3.5 3.5 0 100 7 3.5 3.5 0 003-1.5M11 11h4"/>
  </svg>
);

// Crypto market data — representative prices (no live feed)
export const cryptosByCategory: Record<string, CryptoData[]> = {
  All: [
    {
      name: "Bitcoin",
      symbol: "BTC",
      price: "$104,218",
      change: "+2.34%",
      isPositive: true,
      logo: { icon: <BtcIcon />, bgColor: "#F7931A", textColor: "#fff" },
    },
    {
      name: "Ethereum",
      symbol: "ETH",
      price: "$2,513",
      change: "+1.87%",
      isPositive: true,
      logo: { icon: <EthIcon />, bgColor: "#627EEA", textColor: "#fff" },
    },
    {
      name: "Solana",
      symbol: "SOL",
      price: "$172.40",
      change: "+4.12%",
      isPositive: true,
      logo: { icon: <SolIcon />, bgColor: "#9945FF", textColor: "#fff" },
    },
    {
      name: "BNB",
      symbol: "BNB",
      price: "$648.20",
      change: "+0.95%",
      isPositive: true,
      logo: { icon: <BnbIcon />, bgColor: "#F3BA2F", textColor: "#000" },
    },
    {
      name: "TRON",
      symbol: "TRX",
      price: "$0.2741",
      change: "-1.23%",
      isPositive: false,
      logo: { icon: <TrxIcon />, bgColor: "#FF0013", textColor: "#fff" },
    },
  ],
  "Layer 1": [
    {
      name: "Bitcoin",
      symbol: "BTC",
      price: "$104,218",
      change: "+2.34%",
      isPositive: true,
      logo: { icon: <BtcIcon />, bgColor: "#F7931A", textColor: "#fff" },
    },
    {
      name: "Ethereum",
      symbol: "ETH",
      price: "$2,513",
      change: "+1.87%",
      isPositive: true,
      logo: { icon: <EthIcon />, bgColor: "#627EEA", textColor: "#fff" },
    },
    {
      name: "Solana",
      symbol: "SOL",
      price: "$172.40",
      change: "+4.12%",
      isPositive: true,
      logo: { icon: <SolIcon />, bgColor: "#9945FF", textColor: "#fff" },
    },
    {
      name: "BNB",
      symbol: "BNB",
      price: "$648.20",
      change: "+0.95%",
      isPositive: true,
      logo: { icon: <BnbIcon />, bgColor: "#F3BA2F", textColor: "#000" },
    },
    {
      name: "TRON",
      symbol: "TRX",
      price: "$0.2741",
      change: "-1.23%",
      isPositive: false,
      logo: { icon: <TrxIcon />, bgColor: "#FF0013", textColor: "#fff" },
    },
  ],
  Stablecoins: [
    {
      name: "Tether",
      symbol: "USDT",
      price: "$1.000",
      change: "+0.01%",
      isPositive: true,
      logo: { icon: <UsdtIcon />, bgColor: "#26A17B", textColor: "#fff" },
    },
    {
      name: "USD Coin",
      symbol: "USDC",
      price: "$1.000",
      change: "+0.00%",
      isPositive: true,
      logo: { icon: <UsdcIcon />, bgColor: "#2775CA", textColor: "#fff" },
    },
  ],
};

export const cryptosData: CryptoData[] = cryptosByCategory.All;

// Keep StockData as alias for backward compat with StockItem/StockList
export type StockData = CryptoData;
export const stocksByCategory = cryptosByCategory;
export const stocksData = cryptosData;

// Legacy stubs — no longer used in the UI
export const transferAvatars: string[] = [];
export const transferDetails = { from: { card: "", balance: "" }, to: { card: "" }, amount: "" };
