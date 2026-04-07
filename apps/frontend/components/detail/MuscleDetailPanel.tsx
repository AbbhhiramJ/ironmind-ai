"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, fetchApi } from "../../lib/api";
import { formatDate, formatNumber } from "../../lib/format";
import type { MuscleDetailResponse } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { GlassCard } from "../ui/GlassCard";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";

export function MuscleDetailPanel({ muscleName }: { muscleName: string }) {
  const router = useRouter();
  const [data, setData] = useState<MuscleDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<MuscleDetailResponse>(`/workouts/muscles/${encodeURIComponent(muscleName)}`)
      .then((response) => {
        setData(response);
        setError(null);
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }

        setError(error instanceof Error ? error.message : "Unable to load muscle detail.");
      })
      .finally(() => setLoading(false));
  }, [muscleName, router]);

  if (loading && !data) {
    return <LoadingState label={`Loading ${muscleName} profile...`} />;
  }

  if (error || !data) {
    return <EmptyState title="Muscle Unavailable" description={error ?? "No muscle data found."} />;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Muscle Mapping"
        title={data.muscle}
        description="Foundation layer for future restriction engines, injury risk logic, and adaptive planning."
      />

      <GlassCard className="p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Restriction State</p>
            <p className="mt-2 text-4xl uppercase text-zinc-100">{data.isInjured ? "Protected" : "Available"}</p>
            <p className="mt-3 text-sm text-zinc-400">
              {data.isInjured
                ? "An active injury rule currently affects this muscle group."
                : "No active injury rules are currently limiting this muscle group."}
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Tracked Exercises</p>
            <p className="mt-2 text-5xl uppercase leading-none text-zinc-100">{data.exercises.length}</p>
            <p className="mt-3 text-sm text-zinc-400">Exercise mapping connects training data to muscle-specific detail panels.</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Exercise Links</p>
        <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Volume By Exercise</h3>
        <div className="mt-6 space-y-3">
          {data.exercises.length > 0 ? (
            data.exercises.map((entry) => (
              <div key={entry.exerciseName} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/dashboard/exercise/${encodeURIComponent(entry.exerciseName)}`}
                      scroll={false}
                      className="text-xl uppercase text-zinc-100 transition hover:text-iron-300"
                    >
                      {entry.exerciseName}
                    </Link>
                    <p className="mt-1 text-sm text-zinc-400">
                      Latest session {entry.latestSession ? formatDate(entry.latestSession) : "not available"}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-right text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Volume</p>
                      <p className="mt-1 text-zinc-100">{formatNumber(entry.totalVolume)} kg</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Sessions</p>
                      <p className="mt-1 text-zinc-100">{entry.sessionCount}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Best 1RM</p>
                      <p className="mt-1 text-zinc-100">{formatNumber(entry.bestOneRepMax)} kg</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
              No logged workouts currently map to this muscle.
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

