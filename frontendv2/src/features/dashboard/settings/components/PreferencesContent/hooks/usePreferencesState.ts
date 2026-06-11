"use client";

import { useState } from "react";

export interface PreferencesState {
    darkMode: boolean;
    autoSave: boolean;
    animations: boolean;
}

export interface SelectState {
    language: string;
    currency: string;
}

export function usePreferencesState() {
    const [preferences, setPreferences] = useState<PreferencesState>({
        darkMode: true,
        autoSave: true,
        animations: true,
    });

    const [selects, setSelects] = useState<SelectState>({
        language: "en",
        currency: "EUR",
    });

    const togglePreference = (key: keyof PreferencesState) => {
        setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const setSelectValue = (key: keyof SelectState, value: string) => {
        setSelects((prev) => ({ ...prev, [key]: value }));
    };

    return {
        preferences,
        selects,
        togglePreference,
        setSelectValue,
    };
}
