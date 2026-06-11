"use client";

import { PageHeader, Greeting, QuickActions } from "@/components";

export default function DashboardHeader() {
  return (
    <PageHeader leftSection={<Greeting />} rightSection={<QuickActions />} />
  );
}
