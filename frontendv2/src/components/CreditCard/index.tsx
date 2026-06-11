"use client";

import { useState } from "react";
import { motion, Variants } from "framer-motion";
import { CardContent } from "./components";
import { cardShadows } from "./config/creditCard.config";

interface CardPosition {
  x: number;
  y: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  zIndex: number;
  opacity: number;
}

export interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  gradient: string;
  id?: string;
  onClick?: () => void;
  // Animation props (optional - for CardStack usage)
  animated?: boolean;
  isFront?: boolean;
  isAnimating?: boolean;
  cardVariants?: Variants;
  cardPosition?: CardPosition;
  isRtl?: boolean;
  onSwap?: () => void;
}

/**
 * CreditCard - Displays a styled credit card with optional stack animations
 *
 * When used standalone: just pass card data props
 * When used in CardStack: pass animated=true with animation props
 * Supports unlimited cards in stack with dynamic positioning
 */
export default function CreditCard({
  cardNumber,
  cardHolder,
  expiryDate,
  gradient,
  id = "VISA",
  onClick,
  // Animation props
  animated = false,
  isFront = true,
  isAnimating = false,
  cardVariants,
  cardPosition,
  isRtl = false,
  onSwap,
}: CreditCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const cardElement = (
    <div
      className="w-[280px] h-[180px] rounded-[16px] overflow-hidden relative select-none transition-all duration-300"
      style={{
        background: gradient,
        boxShadow: isHovered ? cardShadows.hovered : cardShadows.default,
        transformStyle: "preserve-3d",
      }}
      onClick={animated ? undefined : onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Card Border with depth */}
      <div
        className="absolute inset-0 border border-white/40 rounded-[16px]"
        style={{ transform: "translateZ(2px)" }}
      />

      {/* Card Content */}
      <CardContent
        cardNumber={cardNumber}
        cardHolder={cardHolder}
        expiryDate={expiryDate}
        id={id}
      />
    </div>
  );

  // Return with animation wrapper for CardStack usage
  if (animated && cardVariants && cardPosition) {
    // During animation, front card going up should stay on top
    // After animation completes, z-index follows cardPosition
    const animationZIndex = isAnimating && isFront ? 100 : cardPosition.zIndex;

    return (
      <motion.div
        className="absolute cursor-pointer"
        variants={cardVariants}
        initial={false}
        animate={
          isAnimating && isFront
            ? "exitUp"
            : {
                x: cardPosition.x,
                y: cardPosition.y,
                z: cardPosition.z,
                rotateX: cardPosition.rotateX,
                rotateY: cardPosition.rotateY,
                rotateZ: cardPosition.rotateZ,
                scale: cardPosition.scale,
                opacity: cardPosition.opacity,
                transition: {
                  duration: 0.5,
                  ease: [0.32, 0.7, 0, 1],
                },
              }
        }
        style={{
          transformStyle: "preserve-3d",
          transformOrigin: isRtl ? "top right" : "top left",
          zIndex: animationZIndex,
          willChange: "transform",
          transform: "translate3d(0, 0, 0)",
          backfaceVisibility: "hidden",
        }}
        onClick={isFront && !isAnimating ? onSwap : undefined}
      >
        {cardElement}
      </motion.div>
    );
  }

  return cardElement;
}

export { CreditCard };
