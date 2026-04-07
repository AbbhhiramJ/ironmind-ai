import { formatDate, formatNumber } from "../../lib/format";
import type { RecentWorkout } from "../../lib/types";
import { GlassCard } from "../ui/GlassCard";

export function RecentWorkoutsList({ workouts }: { workouts: RecentWorkout[] }) {
  return (
    <GlassCard className="p-6">
      <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Session Feed</p>
      <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Recent Workouts</h3>

      <div className="mt-6 space-y-3">
        {workouts.length > 0 ? (
          workouts.map((workout) => (
            <div key={workout.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xl uppercase text-zinc-100">{workout.exerciseName}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    {workout.sets} sets x {workout.reps} reps x {formatNumber(workout.weight)} kg
                  </p>
                </div>
                <p className="text-sm text-zinc-500">{formatDate(workout.createdAt)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">1RM</p>
                  <p className="mt-1 text-zinc-100">{formatNumber(workout.estimatedOneRepMax)} kg</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Volume</p>
                  <p className="mt-1 text-zinc-100">{formatNumber(workout.volume)} kg</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Primary Muscle</p>
                  <p className="mt-1 text-zinc-100">{workout.primaryMuscle}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
            No workouts yet. Log your first session to activate analytics.
          </div>
        )}
      </div>
    </GlassCard>
  );
}

