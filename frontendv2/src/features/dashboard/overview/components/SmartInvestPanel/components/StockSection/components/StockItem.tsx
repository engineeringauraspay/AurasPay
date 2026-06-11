"use client";

import Image from "next/image";
import { type StockData } from "../../../config/smartInvest.config";

interface StockItemProps extends StockData {}

export function StockItem({ name, symbol, price, change, logo, isPositive, imageUrl }: StockItemProps) {
  return (
    <div className="rounded-lg border border-[var(--color-border-primary)] p-2.5 sm:p-3 mb-1.5 sm:mb-2">
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Coin logo */}
        <div
          className="flex items-center justify-center rounded-full w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 overflow-hidden"
          style={!imageUrl ? { backgroundColor: logo.bgColor, color: logo.textColor } : undefined}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              width={36}
              height={36}
              className="w-full h-full object-contain"
              unoptimized={false}
            />
          ) : (
            <div className="w-4 h-4">{logo.icon}</div>
          )}
        </div>

        {/* Coin info */}
        <div className="flex-1 min-w-0" style={{ textAlign: "start" as const }}>
          <div className="text-[var(--color-text-primary)] text-[13px] sm:text-[14px] font-medium truncate">
            {name}
          </div>
          <div className="text-[var(--color-text-muted)] text-[11px] sm:text-[12px]">
            {symbol}
          </div>
        </div>

        {/* Price + % change */}
        <div style={{ textAlign: "end" as const }} className="flex-shrink-0">
          <div className="text-[var(--color-text-primary)] text-[13px] sm:text-[14px] font-medium">
            {price}
          </div>
          <div className={`text-[11px] sm:text-[12px] font-medium ${isPositive ? "text-green-400" : "text-red-400"}`}>
            {change}
          </div>
        </div>
      </div>
    </div>
  );
}
