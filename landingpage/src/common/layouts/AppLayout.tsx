import NavigationMenu from "@/common/modules/NavigationMenu";
import { useNavigationContent } from "@/content/Navigation.Content";
import React from "react";
import Footer from "@/common/modules/Footer";
import { useFooterContent } from "@/content/Footer.Content";


type Props = {
  children: React.ReactNode;
};

export default function AppLayout({ children }: Props) {
  const NavigationContent = useNavigationContent();
  const FooterContent = useFooterContent();

  return (
    <>
      {/* Navigation Menu with Logo */}
      <NavigationMenu {...NavigationContent} />

      {children}

      {/* Footer Section */}
      <Footer {...FooterContent} />
    </>
  );
}
