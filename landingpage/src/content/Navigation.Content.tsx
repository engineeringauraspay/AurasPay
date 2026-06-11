import { NavigationMenuType } from "@/common/modules/NavigationMenu";
import { useLanguage } from "@/common/contexts/LanguageProvider";

export function useNavigationContent(): NavigationMenuType {
  const { t } = useLanguage();

  return {
    links: [
      { title: t("landing_page.navigation.links.api_docs"), href: "/api-docs" },
      { title: t("landing_page.navigation.links.plugins"), href: "/plugin" },
      { title: t("landing_page.navigation.links.auras_pos"), href: "/pos" },
      { title: t("landing_page.navigation.links.pricing"), href: "/#faq" },
      { title: t("landing_page.navigation.links.privacy_policy"), href: "/privacy-policy" },
      { title: t("landing_page.navigation.links.terms_of_use"), href: "/terms-of-use" },
      { title: t("landing_page.navigation.links.contact_us"), href: "/contact" },
    ],
    buttons: [
      { title: t("landing_page.navigation.buttons.login"), href: "/login", type: "secondary" },
      { title: t("landing_page.navigation.buttons.sign_up"), href: "/register", type: "primary" },
    ],
  };
}

// Keep default export for backward compatibility
export default {
  links: [
    { title: "API Docs", href: "/api-docs" },
    { title: "Plugins", href: "/plugin" },
    { title: "Auras Pos", href: "/pos" },
    { title: "Pricing", href: "/#faq" },
    { title: "Privacy Policy", href: "/privacy-policy" },
    { title: "Terms of Use", href: "/terms-of-use" },
    { title: "Contact Us", href: "/contact" },
  ],
  buttons: [
    { title: "Merchant Login", href: "/login", type: "secondary" },
    { title: "Sign Up", href: "/register", type: "primary" },
  ],
} as NavigationMenuType;
