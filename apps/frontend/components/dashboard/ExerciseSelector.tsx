"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ExerciseCatalogItem } from "../../lib/types";
import { formatNumber } from "../../lib/format";
import { GlassCard } from "../ui/GlassCard";

export function ExerciseSelector({ exercises }: { exercises: ExerciseCatalogItem[] }) {
  const [query, setQuery] = useState("");

  const filteredExercises = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();

    return exercises.filter((exercise) => {
      if (!lowerQuery) {
        return true;
      }

      return (
        exercise.name.toLowerCase().includes(lowerQuery) ||
        exercise.primaryMuscle.toLowerCase().includes(lowerQuery) ||
        exercise.secondaryMuscles.some((muscle) => muscle.toLowerCase().includes(lowerQuery))
      );
    });
  }, [exercises, query]);

  return (
    <GlassCard className="p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Exercise Detail System</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Exercise Selector</h3>
        </div>
        <input
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10 lg:max-w-sm"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search exercise or muscle"
        />
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {filteredExercises.map((exercise) => (
          <Link
            key={exercise.name}
            className="group rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-iron-500/40 hover:bg-white/[0.07]"
            href={`/dashboard/exercise/${encodeURIComponent(exercise.name)}`}
            scroll={false}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-2xl uppercase leading-none text-zinc-100">{exercise.name}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-iron-500/25 bg-iron-500/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-iron-200">
                    {exercise.primaryMuscle}
                  </span>
                  {exercise.secondaryMuscles.slice(0, 2).map((muscle) => (
                    <span
                      key={muscle}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs uppercase tracking-[0.2em] text-zinc-400"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>
              {exercise.isRestricted ? (
                <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-200">
                  Restricted
                </span>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-sm text-zinc-300">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Sessions</p>
                <p className="mt-1 text-lg text-zinc-100">{exercise.sessionCount}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Best 1RM</p>
                <p className="mt-1 text-lg text-zinc-100">{formatNumber(exercise.bestOneRepMax)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Latest 1RM</p>
                <p className="mt-1 text-lg text-zinc-100">{formatNumber(exercise.latestOneRepMax)}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </GlassCard>
  );
}

