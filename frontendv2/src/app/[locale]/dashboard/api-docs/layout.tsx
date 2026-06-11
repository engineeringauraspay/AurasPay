import type { Metadata } from "next";
export const metadata: Metadata = { title: "API Docs" };
export default function DashboardApiDocsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
