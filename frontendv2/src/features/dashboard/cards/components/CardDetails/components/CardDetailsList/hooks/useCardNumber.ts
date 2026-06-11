"use client";

import { useState, useCallback } from "react";

/**
 * Hook for managing card number visibility and copy functionality
 */
export function useCardNumber(cardNumber: string) {
    const [showCardNumber, setShowCardNumber] = useState(false);

    const toggleVisibility = useCallback(() => {
        setShowCardNumber((prev) => !prev);
    }, []);

    const copyToClipboard = useCallback(() => {
        navigator.clipboard.writeText(cardNumber);
    }, [cardNumber]);

    const maskedNumber = `•••• •••• •••• ${cardNumber.slice(-4)}`;
    const displayNumber = showCardNumber ? cardNumber : maskedNumber;

    return {
        showCardNumber,
        toggleVisibility,
        copyToClipboard,
        displayNumber,
    };
}
