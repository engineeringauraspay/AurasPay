"use client";

import { motion } from "framer-motion";
import { IconSun, IconMoon } from "@tabler/icons-react";
import { useTheme } from "@/providers/ThemeContext";
import { IconButton } from "@/components/ui";

/**
 * Simple theme toggle - click to switch between dark and light
 * With smooth icon animation
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <IconButton
      onClick={toggleTheme}
      className="relative overflow-hidden"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      icon={
        <>
          <motion.div
            initial={false}
            animate={{
              rotate: isDark ? 0 : 180,
              scale: isDark ? 1 : 0,
              opacity: isDark ? 1 : 0,
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute"
          >
            <IconMoon
              className="w-5 h-5 text-[var(--color-text-primary)]"
              stroke={1.5}
            />
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              rotate: isDark ? -180 : 0,
              scale: isDark ? 0 : 1,
              opacity: isDark ? 0 : 1,
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute"
          >
            <IconSun
              className="w-5 h-5 text-[var(--color-text-primary)]"
              stroke={1.5}
            />
          </motion.div>
        </>
      }
    />
  );
}

export default ThemeToggle;
