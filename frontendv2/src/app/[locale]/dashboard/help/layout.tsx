import type { Metadata } from "next";
export const metadata: Metadata = { title: "Help & Support" };
export default function DashboardHelpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
