import React, { createContext, useContext, useState, useEffect } from "react";
import translations from "../../../landing_translations.json";

type Language = "en" | "ar";

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (path: string) => any;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({} as LanguageContextType);

export const useLanguage = () => useContext(LanguageContext);

type Props = {
  children: React.ReactNode;
};

export default function LanguageProvider({ children }: Props) {
  const [language, setLanguage] = useState<Language>("en");

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language;
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ar")) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Apply RTL/LTR direction to document
  useEffect(() => {
    const isRTL = language === "ar";
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("language", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "ar" : "en"));
  };

  // Translation function - navigates through nested translation object
  const t = (path: string): any => {
    const keys = path.split(".");
    let value: any = translations;

    for (const key of keys) {
      if (value && typeof value === "object" && key in value) {
        value = value[key];
      } else {
        console.warn(`Translation key not found: ${path}`);
        return path;
      }
    }

    // Recursively extract language-specific values
    const extractLanguageValue = (obj: any): any => {
      if (obj === null || obj === undefined) {
        return obj;
      }

      // If it's an object with language keys (en, ar), return the current language value
      if (typeof obj === "object" && !Array.isArray(obj) && ("en" in obj || "ar" in obj)) {
        return obj[language] || obj["en"] || "";
      }

      // If it's an array, map through and extract language values
      if (Array.isArray(obj)) {
        return obj.map(item => extractLanguageValue(item));
      }

      // If it's an object, recursively process all properties
      if (typeof obj === "object") {
        const result: any = {};
        for (const key in obj) {
          result[key] = extractLanguageValue(obj[key]);
        }
        return result;
      }

      return obj;
    };

    return extractLanguageValue(value);
  };

  const value: LanguageContextType = {
    language,
    toggleLanguage,
    t,
    isRTL: language === "ar",
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
