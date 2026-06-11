"use client";

import { useEffect, RefObject } from "react";

/**
 * Hook to detect clicks outside a referenced element
 */
export function useClickOutside(
    ref: RefObject<HTMLElement | null>,
    isActive: boolean,
    onClickOutside: () => void
) {
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                onClickOutside();
            }
        }

        if (isActive) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [ref, isActive, onClickOutside]);
}
