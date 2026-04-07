import type { ReactNode } from "react";
import { DashboardShell } from "../../components/layout/DashboardShell";

export default function DashboardLayout({
  children,
  overlay
}: {
  children: ReactNode;
  overlay: ReactNode;
}) {
  return <DashboardShell overlay={overlay}>{children}</DashboardShell>;
}

