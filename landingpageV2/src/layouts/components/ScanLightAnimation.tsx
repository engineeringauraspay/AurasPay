"use client";

import { useEffect, useRef } from "react";

class ScanAnimation {
  private scanLight: HTMLElement | null = null;
  private animationId: number | null = null;
  private height: number = 20;
  private readonly containerHeight: number = 320;
  private readonly speed: number = 0.8;
  private readonly initialHeight: number = 20;
  private readonly fadeStartHeight: number = 180;

  constructor(element: HTMLElement | null) {
    this.scanLight = element;
    this.init();
  }

  private init(): void {
    if (!this.scanLight) {
      console.warn("Scan light element not found");
      return;
    }

    // Initialize styles
    this.scanLight.style.opacity = "1";
    this.scanLight.style.transition = "opacity 0.2s linear";
    this.scanLight.style.height = `${this.initialHeight}px`;

    // Start animation
    this.startAnimation();
  }

  private animate = (): void => {
    if (!this.scanLight) return;

    this.height += this.speed;

    // Handle fade effect
    if (this.height >= this.fadeStartHeight) {
      const fadeRange = this.containerHeight - this.fadeStartHeight;
      const fadeAmount = (this.height - this.fadeStartHeight) / fadeRange;
      const opacity = Math.max(0, 1 - fadeAmount);
      this.scanLight.style.opacity = opacity.toString();
    } else {
      this.scanLight.style.opacity = "1";
    }

    // Reset height when reaching container height
    if (this.height >= this.containerHeight) {
      this.height = this.initialHeight;
    }

    this.scanLight.style.height = `${this.height}px`;
    this.animationId = requestAnimationFrame(this.animate);
  };

  private startAnimation(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.animationId = requestAnimationFrame(this.animate);
  }

  public destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
}

const ScanLightAnimation = () => {
  const scanLightRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<ScanAnimation | null>(null);

  useEffect(() => {
    if (!scanLightRef.current) return;

    // Initialize animation
    animationRef.current = new ScanAnimation(scanLightRef.current);

    // Cleanup on unmount
    return () => {
      if (animationRef.current) {
        animationRef.current.destroy();
      }
    };
  }, []);

  return (
    <div
      ref={scanLightRef}
      id="scan-light"
      className="absolute bottom-28 left-1/2 -translate-x-1/2 w-64 bg-tertiary blur-xl z-20 pointer-events-none"
    />
  );
};

export default ScanLightAnimation;
