"use client";

import dynamic from "next/dynamic";

const DashboardGrid = dynamic(
  () => import("@/features/dashboard/overview/layouts/DashboardGrid"),
  {
    ssr: false,
  }
);

export default function DashboardPage() {
  return <DashboardGrid />;
}
