"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAuthGuard } from "../../hooks/useAuthGuard";
import { LoadingState } from "../ui/LoadingState";
import { Sidebar } from "./Sidebar";

interface DashboardShellProps {
  children: ReactNode;
  overlay: ReactNode;
}

export function DashboardShell({ children, overlay }: DashboardShellProps) {
  const { user, loading, error } = useAuthGuard();

  if (loading) {
    return <LoadingState label="Verifying session..." />;
  }

  if (!user) {
    return (
      <div className="min-h-screen p-4 sm:p-5">
        <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-3xl items-center justify-center">
          <div className="glass-card w-full max-w-xl p-8 text-center">
            <p className="font-heading text-3xl uppercase tracking-[0.14em] text-zinc-100">Session Check Failed</p>
            <p className="mt-4 text-sm text-zinc-400">
              {error ?? "We couldn't verify your session. If the site was idle, the server may still be waking up."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full border border-iron-500/40 bg-iron-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-iron-400"
              >
                Retry
              </button>
              <Link
                href="/login"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
              >
                Go to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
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
