"use client";

import ReduxProvider from "./ReduxProvider";
import ProgressProviderWrapper from "./progressBarProvider";
import { ThemeProvider } from "@/providers/ThemeContext";
import { ThemeColorProvider } from "@/Demo/ThemeColorSwitcher";

interface ProvidersProps {
  children: React.ReactNode;
  defaultTheme?: string;
}

export default function Providers({
  children,
  defaultTheme = "blue",
}: ProvidersProps) {
  return (
    <ThemeProvider>
      <ThemeColorProvider defaultTheme={defaultTheme}>
        <ProgressProviderWrapper>
          <ReduxProvider>
            {children}
          </ReduxProvider>
        </ProgressProviderWrapper>
      </ThemeColorProvider>
    </ThemeProvider>
  );
}
