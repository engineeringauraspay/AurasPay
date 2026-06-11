"use client";

import { useEffect, useState } from "react";

type Props = {
  monthlyLabel: string;
  annuallyLabel: string;
  annualDiscount: number;
};

const PricingToggle = ({ monthlyLabel, annuallyLabel, annualDiscount }: Props) => {
  const [isAnnual, setIsAnnual] = useState(false);

  useEffect(() => {
    const priceElements = document.querySelectorAll(".price");

    priceElements.forEach((priceEl) => {
      const basePrice = parseFloat((priceEl as HTMLElement).dataset.base || "0");
      const newPrice = isAnnual
        ? Math.round(basePrice * annualDiscount)
        : basePrice;
      priceEl.textContent = newPrice.toString();
    });
  }, [isAnnual, annualDiscount]);

  const handleMonthlyClick = () => {
    if (isAnnual) {
      setIsAnnual(false);
    }
  };

  const handleAnnuallyClick = () => {
    if (!isAnnual) {
      setIsAnnual(true);
    }
  };

  return (
    <div
      id="pricing-toggle"
      data-annual-discount={annualDiscount}
      aria-label="Pricing Plan Switch"
      className="p-3 bg-dark max-w-[310px] mx-auto flex items-center justify-center gap-3 rounded-xl mb-10"
    >
      <button
        id="monthlyBtn"
        onClick={handleMonthlyClick}
        className={`toggle-btn font-medium rounded-md leading-7 py-2 px-5 transition-colors ${!isAnnual
            ? "bg-primary text-text-dark"
            : "bg-transparent text-text-light"
          }`}
      >
        {monthlyLabel}
      </button>
      <button
        id="annuallyBtn"
        onClick={handleAnnuallyClick}
        className={`toggle-btn font-medium rounded-lg leading-7 py-2 px-6 transition-colors ${isAnnual
            ? "bg-primary text-text-dark"
            : "bg-transparent text-text-light"
          }`}
      >
        {annuallyLabel}
      </button>
    </div>
  );
};

export default PricingToggle;
