"use client";

import { useMemo, useState } from "react";
import { ApiError, fetchApi } from "../../lib/api";
import { formatNumber } from "../../lib/format";
import type { ExerciseCatalogItem } from "../../lib/types";
import { GlassCard } from "../ui/GlassCard";

interface AddWorkoutFormProps {
  exercises: ExerciseCatalogItem[];
  onCreated: () => void;
}

export function AddWorkoutForm({ exercises, onCreated }: AddWorkoutFormProps) {
  const [exerciseName, setExerciseName] = useState(exercises[0]?.name ?? "Bench Press");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(8);
  const [weight, setWeight] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const computedMetrics = useMemo(
    () => ({
      estimatedOneRepMax: Number((weight * (1 + reps / 30)).toFixed(2)),
      volume: Number((sets * reps * weight).toFixed(2))
    }),
    [reps, sets, weight]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await fetchApi("/workouts", {
        method: "POST",
        body: JSON.stringify({
          exerciseName,
          sets,
          reps,
          weight
        })
      });

      setSuccess("Workout logged successfully.");
      onCreated();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Unable to save workout.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Workout System</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Add Session</h3>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Live Metrics</p>
          <p className="mt-1 text-sm text-zinc-300">
            1RM {formatNumber(computedMetrics.estimatedOneRepMax)} kg
          </p>
          <p className="text-sm text-zinc-300">Volume {formatNumber(computedMetrics.volume)} kg</p>
        </div>
      </div>

      <form className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4" onSubmit={handleSubmit}>
        <label className="md:col-span-2 xl:col-span-1">
          <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Exercise</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
            list="exercise-options"
            value={exerciseName}
            onChange={(event) => setExerciseName(event.target.value)}
            placeholder="Bench Press"
            required
          />
          <datalist id="exercise-options">
            {exercises.map((exercise) => (
              <option key={exercise.name} value={exercise.name} />
            ))}
          </datalist>
        </label>
        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Sets</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
            min={1}
            max={20}
            type="number"
            value={sets}
            onChange={(event) => setSets(Number(event.target.value))}
            required
          />
        </label>
        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Reps</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
            min={1}
            max={100}
            type="number"
            value={reps}
            onChange={(event) => setReps(Number(event.target.value))}
            required
          />
        </label>
        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Weight (kg)</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
            min={0}
            max={1000}
            step="0.5"
            type="number"
            value={weight}
            onChange={(event) => setWeight(Number(event.target.value))}
            required
          />
        </label>

        <div className="md:col-span-2 xl:col-span-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-h-[24px] text-sm">
            {error ? <p className="text-iron-300">{error}</p> : null}
            {success ? <p className="text-emerald-300">{success}</p> : null}
          </div>
          <button
            className="rounded-2xl bg-iron-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-iron-400 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            type="submit"
          >
            {loading ? "Saving..." : "Log Workout"}
          </button>
        </div>
      </form>
    </GlassCard>
  );
}

