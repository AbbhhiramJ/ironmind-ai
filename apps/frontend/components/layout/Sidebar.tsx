"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Apple, Dumbbell, ShieldAlert, Sparkles } from "lucide-react";
import { clearToken } from "../../lib/auth";
import type { UserProfile } from "../../lib/types";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: Activity },
  { href: "/dashboard/injury", label: "Injury Center", icon: ShieldAlert },
  { href: "/dashboard/nutrition", label: "Nutrition Lab", icon: Apple },
  { href: "/dashboard/planner", label: "AI Planner", icon: Sparkles }
];

export function Sidebar({ user }: { user: UserProfile }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="glass-card-strong sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden p-5">
      <div>
        <div className="inline-flex items-center gap-3 rounded-full border border-iron-500/30 bg-iron-500/10 px-3 py-2 text-xs uppercase tracking-[0.35em] text-iron-300">
          <Dumbbell className="h-4 w-4" />
          IronMind AI
        </div>
        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.4em] text-zinc-500">Athlete</p>
          <p className="mt-2 text-3xl uppercase text-zinc-100">{user.name}</p>
          <p className="mt-2 text-sm text-zinc-400">{user.email}</p>
        </div>
      </div>

      <nav className="mt-10 flex-1 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-iron-500 text-white shadow-[0_12px_30px_rgba(255,77,79,0.35)]"
                  : "bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
        <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">System</p>
        <p className="mt-3 text-sm text-zinc-300">
          Persistent dashboard, protected routes, AI recommendations, and slide-over navigation are active.
        </p>
        <button
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-200 transition hover:bg-white/10"
          onClick={() => {
            clearToken();
            router.replace("/login");
          }}
          type="button"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}

