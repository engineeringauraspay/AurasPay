import React from "react";
import GradientBackgroundImage from "../components/backgrounds/GradientBackgroundImage";
import Container from "../components/containers/Container";
import RedGradientBackground from "@/assets/images/LargeRedBackground.Gradient.svg";
import PricingCard, { PricingCardType } from "../components/cards/PricingCard";

export type PricingTableType = {
  plans: PricingCardType[];
};

export default function PricingTable({ plans }: PricingTableType) {
  
  return (
    <>
      <GradientBackgroundImage
        src={RedGradientBackground}
        position="bottom-0"
      />
      <Container className="z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        {plans && plans.length > 0 ? (
          plans.map((plan, index) => (
            <PricingCard {...plan} key={index} />
          ))
        ) : (
          <div className="col-span-full text-center text-white">
            <p>No pricing plans available</p>
          </div>
        )}
      </Container>
    </>
  );
}
