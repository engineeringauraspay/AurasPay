"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";

interface CardContentProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  id: string;
}

/**
 * Card content displaying logo, card number, holder info and chip
 */
export function CardContent({
  cardNumber,
  cardHolder,
  expiryDate,
  id,
}: CardContentProps) {
  const t = useTranslations();

  return (
    <div
      className="px-6 py-5 h-full flex flex-col justify-between text-white relative"
      style={{
        transform: "translateZ(3px)",
        paddingInlineStart: "24px",
        paddingInlineEnd: "24px",
        paddingBlockStart: "20px",
        paddingBlockEnd: "20px",
      }}
    >
      {/* Header with logo and card type */}
      <div className="flex justify-between items-start">
        <div className="flex gap-1">
          <Image
            src="/auraspaylogo.png"
            alt="AurasPay"
            width={80}
            height={24}
            className="object-contain brightness-0 invert"
          />
        </div>
        <span
          className="text-white font-semibold text-[16px] italic tracking-wider"
          style={{
            transform: "translateZ(2px)",
            textAlign: "end" as const,
          }}
        >
          {id}
        </span>
      </div>

      {/* Card number */}
      <div
        className="text-white font-bold text-[17px] mt-6 mb-4"
        style={{
          letterSpacing: "2px",
          textAlign: "start" as const,
          marginBlockStart: "24px",
          marginBlockEnd: "16px",
        }}
      >
        {cardNumber}
      </div>

      {/* Card holder and expiry info */}
      <div className="flex justify-start items-end mt-auto gap-4">
        <div style={{ textAlign: "start" as const }}>
          <div
            className="text-white/70 text-[10px] uppercase mb-1 tracking-wide"
            style={{ marginBlockEnd: "4px" }}
          >
            {t("Dashboard.cardHolderName") || "Card holder name"}
          </div>
          <div className="text-white text-[13px] font-medium">{cardHolder}</div>
        </div>
        <div style={{ textAlign: "start" as const }}>
          <div
            className="text-white/70 text-[10px] uppercase mb-1 tracking-wide"
            style={{ marginBlockEnd: "4px" }}
          >
            {t("Dashboard.expiryDate") || "Expiry date"}
          </div>
          <div className="text-white text-[13px] font-medium">{expiryDate}</div>
        </div>
        {/* Chip */}
        <div
          className="absolute h-[26px] w-[40px]"
          style={{
            insetBlockEnd: "20px",
            insetInlineEnd: "19px",
            zIndex: -1,
          }}
        >
          <Image
            src="/assets/images/icons/shipCard.svg"
            alt="Card chip"
            fill
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
}
