"use client";

import Link from "next/link";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useInfiniteExerciseHistory } from "../../hooks/useInfiniteExerciseHistory";
import { formatDate, formatNumber, formatPercent, formatShortDate } from "../../lib/format";
import { EmptyState } from "../ui/EmptyState";
import { GlassCard } from "../ui/GlassCard";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";

export function ExerciseDetailPanel({ exerciseName }: { exerciseName: string }) {
  const { exercise, stats, sessions, loading, loadingMore, error, hasMore, sentinelRef } =
    useInfiniteExerciseHistory(exerciseName);

  if (loading && !stats) {
    return <LoadingState label={`Loading ${exerciseName} detail...`} />;
  }

  if (error || !stats) {
    return (
      <EmptyState
        title="Exercise Missing"
        description={error ?? "No session history was found for this exercise."}
      />
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Exercise Overlay"
        title={exercise}
        description="Paginated session history, growth analytics, intensity trend, and muscle context."
      />

      <div className="grid gap-4 xl:grid-cols-6">
        {[
          { label: "Weekly Volume", value: `${formatNumber(stats.weeklyVolume)} kg` },
          { label: "Monthly Volume", value: `${formatNumber(stats.monthlyVolume)} kg` },
          { label: "Lifetime Volume", value: `${formatNumber(stats.lifetimeVolume)} kg` },
          { label: "Growth", value: formatPercent(stats.growthPercentage) },
          { label: "Best 1RM", value: `${formatNumber(stats.bestOneRepMax)} kg` },
          { label: "Trend", value: stats.intensityTrend }
        ].map((item) => (
          <GlassCard key={item.label} className="p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">{item.label}</p>
            <p className="mt-4 text-3xl uppercase leading-none text-zinc-100">{item.value}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Muscle Mapping</p>
            <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Target Areas</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/dashboard/muscle/${encodeURIComponent(stats.primaryMuscle)}`}
              scroll={false}
              className="rounded-full border border-iron-500/25 bg-iron-500/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-iron-200 transition hover:bg-iron-500/20"
            >
              {stats.primaryMuscle}
            </Link>
            {stats.secondaryMuscles.map((muscle) => (
              <Link
                key={muscle}
                href={`/dashboard/muscle/${encodeURIComponent(muscle)}`}
                scroll={false}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-white/[0.08]"
              >
                {muscle}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.trendPoints}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="date"
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                tickFormatter={(value) => formatShortDate(value)}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                tickFormatter={(value) => `${formatNumber(value)}kg`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 18,
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(7, 7, 7, 0.92)"
                }}
                formatter={(value: number) => `${formatNumber(value)} kg`}
                labelFormatter={(label) => formatDate(label)}
              />
              <Line dataKey="estimatedOneRepMax" dot={false} stroke="#ff4d4f" strokeWidth={3} type="monotone" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Infinite History</p>
            <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Session Timeline</h3>
          </div>
          <p className="text-sm text-zinc-400">Frequency in last 30 days: {stats.frequency}</p>
        </div>

        <div className="mt-6 space-y-3">
          {sessions.map((session) => (
            <div key={session.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg uppercase text-zinc-100">
                    {session.sets} x {session.reps} x {formatNumber(session.weight)} kg
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">{formatDate(session.createdAt)}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-right text-sm sm:min-w-[260px]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">1RM</p>
                    <p className="mt-1 text-zinc-100">{formatNumber(session.estimatedOneRepMax)} kg</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Volume</p>
                    <p className="mt-1 text-zinc-100">{formatNumber(session.volume)} kg</p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {hasMore ? <div ref={sentinelRef} className="h-6" /> : null}
          {loadingMore ? <p className="text-center text-sm text-zinc-400">Loading more sessions...</p> : null}
          {!hasMore ? <p className="text-center text-sm text-zinc-500">All sessions loaded.</p> : null}
        </div>
      </GlassCard>
    </div>
  );
}

