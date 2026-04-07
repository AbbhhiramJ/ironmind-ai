"use client";

import type { ReactNode } from "react";
import { useAuthGuard } from "../../hooks/useAuthGuard";
import { LoadingState } from "../ui/LoadingState";
import { Sidebar } from "./Sidebar";

interface DashboardShellProps {
  children: ReactNode;
  overlay: ReactNode;
}

export function DashboardShell({ children, overlay }: DashboardShellProps) {
  const { user, loading } = useAuthGuard();

  if (loading || !user) {
    return <LoadingState label="Verifying session..." />;
  }

  return (
    <div className="min-h-screen p-4 sm:p-5">
      <div className="mx-auto grid max-w-[1800px] gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Sidebar user={user} />
        <main className="relative min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] border border-white/10 bg-black/30 p-4 sm:p-5 lg:p-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,77,79,0.12),transparent_20%),linear-gradient(135deg,rgba(255,255,255,0.03),transparent_30%)]" />
          <div className="relative z-10">{children}</div>
        </main>
      </div>
      {overlay}
    </div>
  );
}

