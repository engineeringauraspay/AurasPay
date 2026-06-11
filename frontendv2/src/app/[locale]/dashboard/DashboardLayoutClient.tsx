"use client";

import { useState } from "react";
import Sidebar from "@/layouts/Sidebar";
import Header from "@/layouts/Header";
import ProtectedRoute from "@/features/auth/ProtectedRoute";

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[var(--color-bg-primary)]">
        <div className="bg-[var(--color-bg-primary)] relative w-full max-w-[1920px] mx-auto">
          <Sidebar
            isMobileMenuOpen={isMobileMenuOpen}
            onMobileMenuClose={() => setIsMobileMenuOpen(false)}
          />

          <Header onMobileMenuToggle={toggleMobileMenu} />

          {isMobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-20 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          <div className="relative z-0 transition-all duration-300 ease-in-out pt-20 lg:pt-24 px-3 sm:px-4 lg:ps-[calc(var(--sidebar-width,120px)+1rem)] pb-4">
            <div className="min-h-[calc(100vh-6rem-2.5rem)] flex flex-col">
              {children}
            </div>

            <footer className="mt-8 sm:mt-10 flex justify-end">
              <p className="text-xs text-[var(--color-text-secondary)]">
                © {new Date().getFullYear()} AurasPay. All rights reserved.
              </p>
            </footer>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
