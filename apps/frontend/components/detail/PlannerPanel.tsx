"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, fetchApi } from "../../lib/api";
import type { PlannerResponse } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { GlassCard } from "../ui/GlassCard";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";

export function PlannerPanel() {
  const router = useRouter();
  const [data, setData] = useState<PlannerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<PlannerResponse>("/planner")
      .then((response) => {
        setData(response);
        setError(null);
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }

        setError(error instanceof Error ? error.message : "Unable to load AI planner.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading && !data) {
    return <LoadingState label="Loading AI planner..." />;
  }

  if (error || !data) {
    return <EmptyState title="Planner Unavailable" description={error ?? "No planner data found."} />;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Adaptive Planning"
        title="AI Planner"
        description="Rule-based recommendations synthesize fatigue, injury state, and nutrition into actionable training guidance."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Primary Decision</p>
          <h3 className="mt-2 text-6xl uppercase leading-none text-zinc-100">{data.nextAction}</h3>
          <p className="mt-4 text-sm text-zinc-400">
            {data.rehabMode
              ? "Rehab mode is active, so training decisions should preserve recovery bandwidth."
              : "No active injury constraints are currently forcing exercise swaps."}
          </p>

          <div className="mt-6 rounded-3xl border border-white/10 bg-black/30 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Restricted Exercises</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.restrictedExercises.length > 0 ? (
                data.restrictedExercises.map((exercise) => (
                  <span
                    key={exercise}
                    className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-200"
                  >
                    {exercise}
                  </span>
                ))
              ) : (
                <span className="text-sm text-zinc-400">No current restrictions detected.</span>
              )}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Plan Blocks</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Next Week Focus</h3>
          <div className="mt-6 space-y-3">
            {data.blocks.map((block) => (
              <div key={block.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xl uppercase text-zinc-100">{block.title}</p>
                <p className="mt-2 text-sm text-zinc-400">{block.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Recommendations</p>
        <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">AI Signals</h3>
        <div className="mt-6 space-y-3">
          {data.recommendations.map((item) => (
            <div key={`${item.type}-${item.title}`} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xl uppercase text-zinc-100">{item.title}</p>
              <p className="mt-2 text-sm text-zinc-400">{item.message}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

