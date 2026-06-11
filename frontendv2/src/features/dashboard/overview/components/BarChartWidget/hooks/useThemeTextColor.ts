"use client";

import { useEffect, useState } from "react";

/**
 * Hook to get theme-aware text color for chart axes
 */
export function useThemeTextColor() {
    const [textColor, setTextColor] = useState("rgba(255,255,255,0.4)");

    useEffect(() => {
        const updateTextColor = () => {
            const rootStyles = getComputedStyle(document.documentElement);
            const mutedColor = rootStyles
                .getPropertyValue("--color-text-muted")
                .trim();
            setTextColor(mutedColor || "rgba(255,255,255,0.4)");
        };

        updateTextColor();

        // Listen for theme changes
        const observer = new MutationObserver(updateTextColor);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });

        return () => observer.disconnect();
    }, []);

    return textColor;
}
