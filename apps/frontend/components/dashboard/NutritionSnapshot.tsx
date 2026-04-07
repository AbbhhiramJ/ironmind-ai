"use client";

import Link from "next/link";
import type { NutritionOverview } from "../../lib/types";
import { formatDate, formatNumber } from "../../lib/format";
import { GlassCard } from "../ui/GlassCard";

export function NutritionSnapshot({ nutrition }: { nutrition: NutritionOverview }) {
  return (
    <GlassCard className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Nutrition System</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Fuel Snapshot</h3>
        </div>
        <Link
          href="/dashboard/nutrition"
          scroll={false}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-200 transition hover:bg-white/10"
        >
          Open Nutrition
        </Link>
      </div>

      {nutrition.latestLog ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Latest Log</p>
            <p className="mt-2 text-3xl uppercase text-zinc-100">{formatDate(nutrition.latestLog.log_date)}</p>
            <p className="mt-3 text-sm text-zinc-400">
              {nutrition.latestStatus?.energyState} · {nutrition.latestStatus?.proteinAdequate ? "Protein on target" : "Protein below target"}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Calories", value: `${formatNumber(nutrition.latestLog.calories)} kcal` },
              { label: "Protein", value: `${formatNumber(nutrition.latestLog.protein)} g` },
              { label: "Carbs", value: `${formatNumber(nutrition.latestLog.carbs)} g` },
              { label: "Fats", value: `${formatNumber(nutrition.latestLog.fats)} g` }
            ].map((entry) => (
              <div key={entry.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">{entry.label}</p>
                <p className="mt-2 text-xl text-zinc-100">{entry.value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
          No nutrition data yet. Open the nutrition panel to log calories and macros.
        </div>
      )}
    </GlassCard>
  );
}

