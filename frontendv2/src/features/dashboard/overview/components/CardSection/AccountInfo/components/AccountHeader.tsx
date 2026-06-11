"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AccountHeader() {
  const router = useRouter();

  return (
    <motion.div
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 md:mb-6 gap-2 sm:gap-3"
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <h3 className="text-[var(--color-text-primary)] text-[14px] sm:text-[16px] md:text-[18px] font-normal text-start">
        Total Received
      </h3>
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push("/dashboard/payments")}
        className="w-full sm:w-auto text-xs sm:text-sm"
      >
        Payments ↗
      </Button>
    </motion.div>
  );
}
