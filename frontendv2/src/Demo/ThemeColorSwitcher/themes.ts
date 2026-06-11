/**
 * Theme Colors Interface
 * Only includes brand-related colors that change between themes.
 * UI colors (backgrounds, borders, text) are handled by CSS light/dark mode.
 */
export interface ThemeColors {
    name: string;
    id: string;
    preview: string; // Primary color for preview

    // Brand Image Filters
    brandHueRotate: string;
    brandSaturate: string;
    brandBrightness: string;

    // Brand Colors (these change with theme)
    brandPrimary: string;
    brandPrimaryLight: string;
    brandSurface: string;
    brandBorder: string;
    brandGlow: string;
    accent: string;

    // Button Colors
    buttonText: string;

    // Card accent colors (brand-related)
    cardAccent: string;
    cardAccentMuted: string;
}

export const themes: ThemeColors[] = [
    {
        name: "Orange",
        id: "orange",
        preview: "#fe4e00",

        brandHueRotate: "hue-rotate(0deg)",
        brandSaturate: "saturate(1)",
        brandBrightness: "brightness(1)",

        brandPrimary: "#fe4e00",
        brandPrimaryLight: "#ff6b1a",
        brandSurface: "rgba(254, 78, 0, 0.1)",
        brandBorder: "rgba(254, 78, 0, 0.2)",
        brandGlow: "rgba(254, 78, 0, 0.3)",
        accent: "#ff8c4d",

        buttonText: "#ffffff",

        cardAccent: "#ff8c4d",
        cardAccentMuted: "#fe4e00",
    },

    {
        name: "Blue",
        id: "blue",
        preview: "#3b82f6",

        brandHueRotate: "hue-rotate(220deg)",
        brandSaturate: "saturate(1.2)",
        brandBrightness: "brightness(1)",

        brandPrimary: "#3b82f6",
        brandPrimaryLight: "#60a5fa",
        brandSurface: "rgba(59, 130, 246, 0.1)",
        brandBorder: "rgba(59, 130, 246, 0.2)",
        brandGlow: "rgba(59, 130, 246, 0.3)",
        accent: "#93c5fd",

        buttonText: "#ffffff",

        cardAccent: "#60a5fa",
        cardAccentMuted: "#3b82f6",
    },

    {
        name: "Golden",
        id: "golden",
        preview: "#d4a017",

        brandHueRotate: "hue-rotate(40deg)",
        brandSaturate: "saturate(1.3)",
        brandBrightness: "brightness(1.1)",

        brandPrimary: "#d4a017",
        brandPrimaryLight: "#f0c040",
        brandSurface: "rgba(212, 160, 23, 0.1)",
        brandBorder: "rgba(212, 160, 23, 0.2)",
        brandGlow: "rgba(212, 160, 23, 0.3)",
        accent: "#ffd700",

        buttonText: "#1a1a1a",

        cardAccent: "#f0c040",
        cardAccentMuted: "#d4a017",
    },

    {
        name: "Silver",
        id: "silver",
        preview: "#6b7280",

        brandHueRotate: "hue-rotate(0deg)",
        brandSaturate: "saturate(0)",
        brandBrightness: "brightness(1)",

        brandPrimary: "#6b7280",
        brandPrimaryLight: "#9ca3af",
        brandSurface: "rgba(107, 114, 128, 0.1)",
        brandBorder: "rgba(107, 114, 128, 0.2)",
        brandGlow: "rgba(107, 114, 128, 0.3)",
        accent: "#d1d5db",

        buttonText: "#ffffff",

        cardAccent: "#9ca3af",
        cardAccentMuted: "#6b7280",
    },
];
