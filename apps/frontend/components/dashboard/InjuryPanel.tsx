"use client";

import Link from "next/link";
import type { InjurySummary } from "../../lib/types";
import { formatDate } from "../../lib/format";
import { GlassCard } from "../ui/GlassCard";

export function InjuryPanel({ injuries }: { injuries: InjurySummary }) {
  const activeInjuries = injuries.injuries.filter((injury) => injury.status === "Active").slice(0, 4);

  return (
    <GlassCard className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Injury System</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Recovery Board</h3>
        </div>
        <Link
          href="/dashboard/injury"
          scroll={false}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-200 transition hover:bg-white/10"
        >
          Open Injury Center
        </Link>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Status</p>
          <p className="mt-2 text-3xl uppercase text-zinc-100">
            {injuries.rehabMode ? "Rehab Mode" : "Clear To Train"}
          </p>
          <p className="mt-3 text-sm text-zinc-400">
            {injuries.rehabMode
              ? "Active injuries are influencing recommendation logic and exercise restrictions."
              : "No active injuries are currently restricting exercises."}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Active Injuries</p>
          <p className="mt-2 text-5xl uppercase leading-none text-zinc-100">{injuries.activeCount}</p>
          <p className="mt-3 text-sm text-zinc-400">Recover entries from the full injury panel when symptoms resolve.</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {activeInjuries.length > 0 ? (
          activeInjuries.map((injury) => (
            <div key={injury.id} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg uppercase text-zinc-100">{injury.injury_name}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    {injury.body_part} · {injury.severity} · added {formatDate(injury.created_at)}
                  </p>
                </div>
                <span className="rounded-full border border-iron-500/25 bg-iron-500/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-iron-200">
                  {injury.status}
                </span>
              </div>
              {injury.notes ? <p className="mt-3 text-sm text-zinc-400">{injury.notes}</p> : null}
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
            No active injuries logged. Use the Injury Center to add one if rehab work becomes necessary.
          </div>
        )}
      </div>
    </GlassCard>
  );
}

