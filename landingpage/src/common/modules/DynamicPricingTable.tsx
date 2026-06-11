import React, { useEffect, useState } from "react";
import { subscriptionAPI } from "@/services/api";
import { transformSubscriptionPlansToCards, fallbackPricingData, translatePricingPlans } from "@/utils/pricingUtils";
import { PricingCardType } from "../components/cards/PricingCard";
import PricingTable from "./PricingTable";
import { useLanguage } from "@/common/contexts/LanguageProvider";

interface DynamicPricingTableProps {
  className?: string;
}

export default function DynamicPricingTable({ className }: DynamicPricingTableProps) {
  const { language } = useLanguage();
  const [plans, setPlans] = useState<PricingCardType[]>(fallbackPricingData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const subscriptionPlans = await subscriptionAPI.getPublicPlans();
        
        if (subscriptionPlans.length > 0) {
          const transformedPlans = transformSubscriptionPlansToCards(subscriptionPlans);
          setPlans(transformedPlans);
        } else {
          // Use fallback data if no plans returned
          console.warn('No subscription plans returned from API, using fallback data');
        }
      } catch (err) {
        console.error('Error fetching subscription plans:', err);
        setError('Failed to load pricing plans');
        // Keep fallback data on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlans();
  }, []);

  // Translate plans when language changes
  useEffect(() => {
    setPlans(currentPlans => translatePricingPlans(currentPlans, language));
  }, [language]);

  // Show loading state
  if (isLoading) {
    return (
      <div className={`flex justify-center items-center py-20 ${className || ''}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 dark:border-white light:border-slate-900"></div>
        <span className="ml-4 dark:text-white light:text-slate-900">Loading pricing plans...</span>
      </div>
    );
  }

  // Show error state (but still render fallback data)
  if (error) {
    console.warn(`Pricing API Error: ${error}. Using fallback data.`);
  }

  return (
    <div className={className}>
      <PricingTable plans={plans} />
    </div>
  );
}
