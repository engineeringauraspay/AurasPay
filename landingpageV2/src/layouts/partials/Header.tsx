"use client";

import config from "@/config/config.json";
import menu from "@/config/menu.json";
import Logo from "@/layouts/components/Logo";
import ImageFallback from "@/layouts/helpers/ImageFallback";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";

export interface ChildNavigationLink {
  name: string;
  url: string;
}

export interface NavigationLink {
  name: string;
  url: string;
  hasChildren?: boolean;
  children?: ChildNavigationLink[];
}

const Header = () => {
  const { main }: { main: NavigationLink[] } = menu;
  const { navigation_button } = config;
  const pathname = usePathname();

  useEffect(() => {
    // Header Scroll Effect
    const header = document.getElementById("main-header");
    if (header) {
      const handleScroll = () => {
        if (window.scrollY > 50) {
          header.classList.add("bg-body");
        } else {
          header.classList.remove("bg-body");
        }
      };
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, []);

  useEffect(() => {
    // Mobile Navigation Toggle
    const navToggleBtn = document.getElementById("nav-toggle-btn");
    const navMenu = document.getElementById("mobile-menu");

    if (navToggleBtn && navMenu) {
      const handleToggle = () => {
        const isExpanded =
          navToggleBtn.getAttribute("aria-expanded") === "true";
        navToggleBtn.setAttribute("aria-expanded", String(!isExpanded));

        if (isExpanded) {
          navMenu.classList.add("hidden");
        } else {
          navMenu.classList.remove("hidden");
        }
      };
      navToggleBtn.addEventListener("click", handleToggle);
      return () => navToggleBtn.removeEventListener("click", handleToggle);
    }
  }, []);

  return (
    <header id="main-header" className="header">
      <nav className="navbar container flex items-center justify-between">
        {/* Left: Logo + Desktop Nav */}
        <div className="flex gap-17 items-center">
          <Logo />

          {/* Desktop Nav */}
          <ul id="nav-menu" className="hidden lg:flex gap-2 items-center">
            {
              main.map((menu) => (
                <React.Fragment key={menu.name}>
                  {menu.hasChildren ? (
                    <li className="relative group navbar-nav">
                      <button
                        className="hidden lg:flex items-center gap-2 px-3 py-1 nav-link cursor-pointer"
                        aria-haspopup="true"
                        aria-expanded="false"
                      >
                        {menu.name}
                        <svg
                          className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>

                      {/* Hover Bridge to preserve gap and hover */}
                      <div
                        className="hidden lg:block absolute top-full left-0 w-full h-2 z-40 group-hover:block group-hover:opacity-100 opacity-0 transition duration-300"
                        style={{ pointerEvents: "auto" }}
                      />

                      {/* Dropdown Menu */}
                      <div className="hidden md:flex absolute mt-2 w-auto min-w-[600px] z-50 rounded-xl bg-dark p-8 text-text-light opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-300 border border-white/5">
                        {/* Columns */}
                        <ul className="grid grid-cols-3 gap-x-8 gap-y-4 w-full">
                          {menu.children?.map((child) => (
                            <li key={child.url}>
                              <Link
                                href={child.url}
                                className={`nav-sub-link whitespace-nowrap ${pathname === child.url ? "text-primary" : ""}`}
                              >
                                {child.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ) : (
                    <li className="navbar-nav">
                      <Link
                        className={`nav-link ${pathname === menu.url ? "text-primary" : ""}`}
                        href={menu.url}
                      >
                        {menu.name}
                      </Link>
                    </li>
                  )}
                </React.Fragment>
              ))
            }
          </ul>
        </div>

        {/* Right: Navigation Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          <Link className="btn btn-outline-primary" href="/login">
            Login
          </Link>
          <Link className="btn btn-primary" href="/register">
            Get Started
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          id="nav-toggle-btn"
          className="lg:hidden cursor-pointer w-6 h-6 mt-auto"
          aria-label="Toggle menu"
          aria-expanded="false"
        >
          <div className="relative w-full h-full">
            <span className="hamburger-line top-line"></span>
            <span className="hamburger-line middle-line"></span>
            <span className="hamburger-line bottom-line"></span>
          </div>
        </button>

        {/* Mobile Nav */}
        <ul
          id="mobile-menu"
          className="absolute w-full top-14 lg:hidden p-8 bg-dark rounded-2xl text-text-light space-y-3 border border-white/5 max-w-lg right-0 hidden max-h-172 overflow-y-auto overscroll-contain"
        >
          {
            main.map((menu) => (
              <React.Fragment key={menu.name}>
                {menu.hasChildren ? (
                  <>
                    {/* Mobile dropdown header */}
                    <li className="py-2 border-b border-white/10">
                      <span className="text-primary font-semibold">{menu.name}</span>
                    </li>
                    {/* Mobile dropdown items */}
                    {menu.children?.map((child) => (
                      <li key={child.url} className="pl-4">
                        <Link
                          href={child.url}
                          className={`hover:text-primary block py-1 ${pathname === child.url ? "text-primary" : ""}`}
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </>
                ) : (
                  <li>
                    <Link
                      href={menu.url}
                      className={`hover:text-primary block py-1 ${pathname === menu.url ? "text-primary" : ""}`}
                    >
                      {menu.name}
                    </Link>
                  </li>
                )}
              </React.Fragment>
            ))
          }
          {/* Navigation Buttons */}
          <div className="pt-4 border-t border-white/10 w-full space-y-3">
            <Link
              className="btn btn-outline-primary block text-center"
              href="/login"
            >
              Login
            </Link>
            <Link
              className="btn btn-primary block text-center"
              href="/register"
            >
              Get Started
            </Link>
          </div>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
