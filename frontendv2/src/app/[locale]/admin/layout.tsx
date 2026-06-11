import type { Metadata } from "next";
import DashboardLayoutClient from "../dashboard/DashboardLayoutClient";

export const metadata: Metadata = { title: "Admin Panel — AurasPay" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayoutClient>{children}</DashboardLayoutClient>;
}
