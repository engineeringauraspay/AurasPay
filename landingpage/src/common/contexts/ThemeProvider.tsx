import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import * as Themes from "@/theme/Theme.Colors";
import ThemeConfig from "../../theme/Theme.Config";

/**
 * ThemeProvider
 * Provides the theme to the application from the Theme config under /src/theme/Theme.Config.ts
 * Theme colors are defined under /src/theme/Theme.Colors.ts
 */

type Props = {
  children: React.ReactNode;
};

interface ThemeInterface {
  main: string;
  gradient: {
    from: string;
    to: string;
  };
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext({} as ThemeInterface);

export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: Props) {
  const [isDark, setIsDark] = useState(true);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setIsDark(savedTheme === "dark");
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const ThemeFile = useMemo(
    () => Themes[ThemeConfig.theme as keyof typeof Themes],
    []
  );

  const LightThemeFile = useMemo(
    () => Themes["LightBlue" as keyof typeof Themes],
    []
  );

  const currentTheme = isDark ? ThemeFile : LightThemeFile;

  const Theme: ThemeInterface = useMemo(() => {
    return {
      main: currentTheme.main,
      gradient: {
        from: currentTheme.gradient.from,
        to: currentTheme.gradient.to,
      },
      isDark,
      toggleTheme,
    };
  }, [currentTheme, isDark]);

  return (
    <ThemeContext.Provider value={Theme}>{children}</ThemeContext.Provider>
  );
}
