"use client";

import { motion } from "framer-motion";

interface BalanceDisplayProps {
  balance: number;
}

function formatBalance(n: number): string {
  if (n === 0) return "0.00";
  if (n < 0.01) return n.toFixed(6);
  if (n < 1000) return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function BalanceDisplay({ balance }: BalanceDisplayProps) {
  return (
    <motion.div
      className="mb-3 sm:mb-4 md:mb-6 text-start"
      initial={false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, type: "spring", duration: 0.6 }}
    >
      <div className="flex items-baseline gap-2 text-[var(--color-text-primary)] text-[28px] sm:text-[32px] md:text-[38px] font-semibold leading-none tabular-nums">
        {formatBalance(balance)}
        <motion.span
          className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px] md:text-[14px] font-normal"
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          completed
        </motion.span>
      </div>
    </motion.div>
  );
}
