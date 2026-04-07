import Link from "next/link";
import type { PlannerResponse } from "../../lib/types";
import { GlassCard } from "../ui/GlassCard";

export function RecommendationsPanel({ planner }: { planner: PlannerResponse }) {
  return (
    <GlassCard className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">AI Trainer Logic</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Coach Signals</h3>
        </div>
        <Link
          href="/dashboard/planner"
          scroll={false}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-200 transition hover:bg-white/10"
        >
          Open Planner
        </Link>
      </div>

      <div className="mt-6 rounded-3xl border border-iron-500/20 bg-iron-500/10 p-5">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Next Action</p>
        <p className="mt-2 text-5xl uppercase leading-none text-zinc-100">{planner.nextAction}</p>
      </div>

      <div className="mt-6 space-y-3">
        {planner.recommendations.map((recommendation) => (
          <div key={`${recommendation.type}-${recommendation.title}`} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-lg uppercase text-zinc-100">{recommendation.title}</p>
            <p className="mt-2 text-sm text-zinc-400">{recommendation.message}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

