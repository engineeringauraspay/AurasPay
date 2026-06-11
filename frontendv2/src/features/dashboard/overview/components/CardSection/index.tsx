"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import CardStack from "./CardStack";
import AccountInfo from "./AccountInfo";
import type { CardData } from "./CardStack/config/cardStack.config";

const WALLET_META: Record<string, { label: string; gradient: string }> = {
  eth:  { label: "Ethereum",  gradient: "linear-gradient(135deg, #1a1a3e 0%, #627EEA 100%)" },
  bnb:  { label: "BNB Chain", gradient: "linear-gradient(135deg, #1a1200 0%, #F3BA2F 100%)" },
  sol:  { label: "Solana",    gradient: "linear-gradient(135deg, #1a0a2e 0%, #9945FF 100%)" },
  trx:  { label: "Tron",      gradient: "linear-gradient(135deg, #1a0000 0%, #FF0013 100%)" },
};

function truncate(addr: string | null) {
  if (!addr) return "";
  return addr.length > 16 ? `${addr.slice(0, 8)}...${addr.slice(-6)}` : addr;
}

const FALLBACK: CardData[] = [
  {
    id: "placeholder",
    cardNumber: "No wallets configured",
    cardHolder: "Add wallets in Settings",
    expiryDate: "",
    gradient: "linear-gradient(60deg, #151333 30%, var(--color-primary) 70%, var(--color-accent) 100%)",
  },
];

export default function CardSection() {
  const user = useSelector((state: RootState) => state.auth.user);

  const cards = useMemo<CardData[]>(() => {
    if (!user) return FALLBACK;
    const wallets = [
      { key: "eth",  addr: user.ethAddress },
      { key: "bnb",  addr: user.bnbAddress },
      { key: "sol",  addr: user.walletAddress },
      { key: "trx",  addr: user.tronAddress },
    ].filter((w) => w.addr);

    if (wallets.length === 0) return FALLBACK;

    return wallets.map(({ key, addr }) => ({
      id: key,
      cardNumber: truncate(addr),
      cardHolder: WALLET_META[key].label,
      expiryDate: user.name ?? "",
      gradient: WALLET_META[key].gradient,
    }));
  }, [user]);

  return (
    <motion.div
      className="bg-[var(--color-bg-card)] rounded-[12px] md:rounded-[20px] border border-[var(--color-border-primary)]"
      style={{ transformStyle: "preserve-3d" }}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background Gradient Ellipse - Responsive to direction */}
      <div className="absolute inset-0 w-full h-full rounded-[12px] md:rounded-[20px] pointer-events-none overflow-hidden">
        <motion.div
          className="absolute pointer-events-none -rotate-20 rtl:rotate-20 opacity-60!"
          style={{
            insetBlockStart: "-140px",
            insetInlineEnd: "-110px",
            inlineSize: "570px",
            blockSize: "260px",
            background:
              "linear-gradient(60deg, var(--color-primary) 0%, var(--color-accent) 100%)",
            borderRadius: "50%",
            filter: "blur(70px)",
          }}
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        />
      </div>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between h-auto lg:h-[250px] relative z-10 p-3 sm:p-4 md:p-6 gap-4 lg:gap-6">
        {/* Wallet Cards Stack with Coming Soon overlay */}
        <div className="flex-1 flex justify-center lg:justify-start relative">
          <CardStack cards={cards} />
          {/* Coming Soon badge — virtual card issuance not yet available */}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-2 pointer-events-none">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider bg-black/50 backdrop-blur-sm border border-white/20 text-white/80 uppercase">
              Virtual Card · Coming Soon
            </span>
          </div>
        </div>

        {/* Account Info and Actions */}
        <AccountInfo />
      </div>
    </motion.div>
  );
}
