import { NavigationItem } from "../types";
import {
  Home,
  BarChart3,
  CreditCard,
  ArrowRightLeft,
  Settings,
  HelpCircle,
  ShoppingCart,
  Package,
  Code,
  Wallet,
} from "lucide-react";

// Lucide icons with consistent sizing
const OverviewIcon = () => <Home className="w-5 h-5" />;
const AnalyticsIcon = () => <BarChart3 className="w-5 h-5" />;
const CardsIcon = () => <CreditCard className="w-5 h-5" />;
const TransactionsIcon = () => <ArrowRightLeft className="w-5 h-5" />;
const SettingsIcon = () => <Settings className="w-5 h-5" />;
const HelpIcon = () => <HelpCircle className="w-5 h-5" />;
const PosIcon = () => <ShoppingCart className="w-5 h-5" />;
const PluginsIcon = () => <Package className="w-5 h-5" />;
const ApiDocsIcon = () => <Code className="w-5 h-5" />;
const MyWalletsIcon = () => <Wallet className="w-5 h-5" />;

export const NAVIGATION_ROUTES = {
  DASHBOARD: "/dashboard",
  ANALYTICS: "/dashboard/analytics",
  MY_CARDS: "/dashboard/my-cards",
  PAYMENT_LINKS: "/dashboard/create-payment",
  TRANSACTIONS: "/dashboard/payments",
  SETTINGS: "/dashboard/settings",
  HELP: "/dashboard/help",
  POS: "/dashboard/pos",
  PLUGINS: "/dashboard/plugins",
  API_DOCS: "/dashboard/api-docs",
  MY_WALLETS: "/dashboard/my-wallets",
  UI_COMPONENTS: "/dashboard/ui-component",
} as const;

// Configuration for sidebar navigation items (without translations)
export const sidebarNavigationConfig = [
  {
    id: "overview",
    icon: <OverviewIcon />,
    labelKey: "Sidebar.overview",
    href: NAVIGATION_ROUTES.DASHBOARD,
    tooltipKey: "Sidebar.overviewTooltip",
  },
  {
    id: "payment-links",
    icon: <CardsIcon />,
    labelKey: "Sidebar.myCards",
    href: NAVIGATION_ROUTES.PAYMENT_LINKS,
    tooltipKey: "Sidebar.myCardsTooltip",
  },
  {
    id: "analytics",
    icon: <AnalyticsIcon />,
    labelKey: "Sidebar.analytics",
    href: NAVIGATION_ROUTES.ANALYTICS,
    tooltipKey: "Sidebar.analyticsTooltip",
  },
  {
    id: "transactions",
    icon: <TransactionsIcon />,
    labelKey: "Sidebar.transactions",
    href: NAVIGATION_ROUTES.TRANSACTIONS,
    tooltipKey: "Sidebar.transactionsTooltip",
  },
  {
    id: "my-wallets",
    icon: <MyWalletsIcon />,
    labelKey: "Sidebar.myWallets",
    href: NAVIGATION_ROUTES.MY_WALLETS,
    tooltipKey: "Sidebar.myWalletsTooltip",
  },
  {
    id: "pos",
    icon: <PosIcon />,
    labelKey: "Sidebar.pos",
    href: NAVIGATION_ROUTES.POS,
    tooltipKey: "Sidebar.posTooltip",
  },
  {
    id: "plugins",
    icon: <PluginsIcon />,
    labelKey: "Sidebar.plugins",
    href: NAVIGATION_ROUTES.PLUGINS,
    tooltipKey: "Sidebar.pluginsTooltip",
  },
  {
    id: "api-docs",
    icon: <ApiDocsIcon />,
    labelKey: "Sidebar.apiDocs",
    href: NAVIGATION_ROUTES.API_DOCS,
    tooltipKey: "Sidebar.apiDocsTooltip",
  },
  {
    id: "help",
    icon: <HelpIcon />,
    labelKey: "Sidebar.help",
    href: NAVIGATION_ROUTES.HELP,
    tooltipKey: "Sidebar.helpTooltip",
  },
];

export const settingsItemConfig = {
  id: "settings",
  icon: <SettingsIcon />,
  labelKey: "Sidebar.settings",
  href: NAVIGATION_ROUTES.SETTINGS,
  tooltipKey: "Sidebar.settingsTooltip",
};

// Legacy exports for backward compatibility
export const sidebarNavigation: NavigationItem[] = [
  {
    id: "overview",
    icon: <OverviewIcon />,
    label: "Overview",
    href: NAVIGATION_ROUTES.DASHBOARD,
    tooltip: "Dashboard Overview",
  },
  {
    id: "create-payment",
    icon: <CardsIcon />,
    label: "Payment Links",
    href: NAVIGATION_ROUTES.PAYMENT_LINKS,
    tooltip: "Create Payment Links",
  },
  {
    id: "analytics",
    icon: <AnalyticsIcon />,
    label: "Analytics",
    href: NAVIGATION_ROUTES.ANALYTICS,
    tooltip: "View Analytics",
  },
  {
    id: "transactions",
    icon: <TransactionsIcon />,
    label: "Transactions",
    href: NAVIGATION_ROUTES.TRANSACTIONS,
    tooltip: "Transaction History",
  },
  {
    id: "pos",
    icon: <PosIcon />,
    label: "POS",
    href: NAVIGATION_ROUTES.POS,
    tooltip: "Point of Sale",
  },
  {
    id: "plugins",
    icon: <PluginsIcon />,
    label: "Plugins",
    href: NAVIGATION_ROUTES.PLUGINS,
    tooltip: "Plugins & Integrations",
  },
  {
    id: "api-docs",
    icon: <ApiDocsIcon />,
    label: "API Docs",
    href: NAVIGATION_ROUTES.API_DOCS,
    tooltip: "API Documentation",
  },
  {
    id: "help",
    icon: <HelpIcon />,
    label: "Help",
    href: NAVIGATION_ROUTES.HELP,
    tooltip: "Help & Support",
  },
];
