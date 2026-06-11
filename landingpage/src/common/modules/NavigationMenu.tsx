import React, { useEffect, useState } from "react";
import { useScrollPosition } from "@/common/hooks/useScrollPosition";
import { ButtonType } from "@/common/components/buttons/NextButton";
import classNames from "classnames";
import { IconMenu2, IconX, IconSun, IconMoon } from "@tabler/icons";
import { ANIMATE_MOBILE_MENU } from "@/common/animations/Animations";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";
import NextButton from "@/common/components/buttons/NextButton";
import Link from "next/link";
import { scrollIfNoHash } from "../utils/LinkScrollHelper";
import { useTheme } from "@/common/contexts/ThemeProvider";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export type NavigationMenuType = {
  links?: ButtonType[];
  buttons?: ButtonType[];
};

export default function NavigationMenu({ links, buttons }: NavigationMenuType) {
  const scrollPosition = useScrollPosition();
  const [scrollClass, setScrollClass] = useState("");
  const [mobileNavVisible, setMobileNavVisible] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useLanguage();
  const mobileNavClass = mobileNavVisible ? (isDark ? "bg-black" : "bg-white") : "";

  useEffect(() => {
    if (scrollPosition.y > 100) {
      setScrollClass(isDark
        ? "border-neutral-600/40 bg-black/80"
        : "border-slate-200/60 bg-white/95 shadow-sm");
    } else {
      setScrollClass("");
    }
  }, [scrollPosition, isDark]);

  return (
    <nav
      className={classNames(
        "nav fixed top-0 z-50 w-full border-b border-transparent backdrop-blur transition-all duration-500",
        scrollClass,
        mobileNavClass
      )}
    >
      <div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 py-1.5 px-4 sm:py-2 sm:px-6 lg:gap-0">
          <div className="shrink-0">
            <Logo />
          </div>
          <ul className="hidden flex-wrap justify-center gap-2 text-xs font-medium lg:flex lg:gap-0 lg:text-sm dark:text-neutral-400 light:text-slate-700">
            {links &&
              links.map((link, index) => (
                <li key={index}>
                  <Link
                    scroll={scrollIfNoHash(link.href)}
                    href={link.href}
                    className="inline-link px-3 py-3 lg:px-5"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
          </ul>
          <ul className="hidden lg:flex">
            <li className="flex gap-4 items-center">
              <button
                onClick={toggleLanguage}
                className="px-3 py-2 rounded-lg transition-all duration-300 hover:bg-neutral-800 dark:hover:bg-neutral-800 hover:bg-neutral-200 font-medium text-sm dark:text-neutral-300 light:text-slate-700"
                aria-label="Toggle language"
              >
                {language === "en" ? "العربية" : "English"}
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg transition-all duration-300 hover:bg-neutral-800 dark:hover:bg-neutral-800 hover:bg-neutral-200"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <IconSun size={20} className="text-yellow-400" />
                ) : (
                  <IconMoon size={20} className="text-blue-600" />
                )}
              </button>
              {buttons &&
                buttons.map((button, index) => (
                  <NextButton {...button} key={index} size="small" />
                ))}
            </li>
          </ul>
          <div
            onClick={() => setMobileNavVisible(!mobileNavVisible)}
            className="block lg:hidden"
          >
            {mobileNavVisible ? <IconX></IconX> : <IconMenu2></IconMenu2>}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileNavVisible && (
          <motion.ul
            initial="hidden"
            whileInView="show"
            exit="exit"
            variants={ANIMATE_MOBILE_MENU}
            viewport={{ once: true }}
            className={classNames(
              "flex flex-col border-b-2 border-t-2 py-3 text-sm font-medium lg:hidden dark:border-neutral-800/40 dark:text-neutral-300 light:border-slate-200 light:text-slate-700",
              scrollClass,
              mobileNavClass
            )}
            onClick={() => setMobileNavVisible(!mobileNavVisible)}
          >
            {links &&
              links.map((link, index) => (
                <li key={index}>
                  <Link
                    scroll={scrollIfNoHash(link.href)}
                    href={link.href}
                    className="inline-link mx-3 border-b px-2 py-2 last-of-type:border-b-0 dark:border-neutral-800 light:border-slate-200 block"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            <li className="flex gap-4 px-5 py-3 items-center">
              <button
                onClick={toggleLanguage}
                className="px-3 py-2 rounded-lg transition-all duration-300 hover:bg-neutral-800 dark:hover:bg-neutral-800 hover:bg-neutral-200 font-medium text-sm dark:text-neutral-300 light:text-slate-700"
                aria-label="Toggle language"
              >
                {language === "en" ? "العربية" : "English"}
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg transition-all duration-300 hover:bg-neutral-800 dark:hover:bg-neutral-800 hover:bg-neutral-200"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <IconSun size={20} className="text-yellow-400" />
                ) : (
                  <IconMoon size={20} className="text-blue-600" />
                )}
              </button>
              {buttons &&
                buttons.map((button, index) => (
                  <NextButton
                    key={index}
                    href={button.href}
                    title={button.title}
                    type={button.type}
                    size="small"
                  />
                ))}
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </nav>
  );
}
