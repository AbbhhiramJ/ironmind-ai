"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ApiError, fetchApi } from "../../lib/api";
import { formatDate, formatNumber, formatShortDate } from "../../lib/format";
import type { NutritionOverview } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { GlassCard } from "../ui/GlassCard";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function NutritionDetailPanel() {
  const router = useRouter();
  const [data, setData] = useState<NutritionOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    logDate: todayIsoDate(),
    calories: 2200,
    protein: 140,
    carbs: 240,
    fats: 70
  });

  const loadData = useCallback(async () => {
    try {
      const response = await fetchApi<NutritionOverview>("/nutrition");
      setData(response);
      setError(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }

      setError(error instanceof Error ? error.message : "Unable to load nutrition overview.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    try {
      await fetchApi("/nutrition", {
        method: "POST",
        body: JSON.stringify(form)
      });
      await loadData();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Unable to save nutrition log.");
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return <LoadingState label="Loading nutrition systems..." />;
  }

  if (error && !data) {
    return <EmptyState title="Nutrition Unavailable" description={error} />;
  }

  const chartData = data?.logs ?? [];

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Macro Intelligence"
        title="Nutrition Lab"
        description="Log daily intake, detect deficit or surplus, and feed the recovery engine with macro context."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Daily Entry</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Log Macros</h3>
          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Date</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                type="date"
                value={form.logDate}
                onChange={(event) => setForm((current) => ({ ...current, logDate: event.target.value }))}
                required
              />
            </label>
            {[
              { key: "calories", label: "Calories" },
              { key: "protein", label: "Protein (g)" },
              { key: "carbs", label: "Carbs (g)" },
              { key: "fats", label: "Fats (g)" }
            ].map((field) => (
              <label key={field.key} className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">{field.label}</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                  type="number"
                  min={0}
                  value={form[field.key as keyof typeof form]}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [field.key]: Number(event.target.value)
                    }))
                  }
                  required
                />
              </label>
            ))}
            {error ? <p className="text-sm text-iron-300">{error}</p> : null}
            <button
              className="rounded-2xl bg-iron-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-iron-400 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? "Saving..." : "Save Nutrition Log"}
            </button>
          </form>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Macro Trend</p>
              <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Recent Intake</h3>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-300">
              {data?.latestStatus
                ? `${data.latestStatus.energyState} · ${data.latestStatus.proteinAdequate ? "Protein adequate" : "Protein below target"}`
                : "No nutrition status yet"}
            </div>
          </div>

          <div className="mt-8 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="log_date"
                  tick={{ fill: "#a1a1aa", fontSize: 12 }}
                  tickFormatter={(value) => formatShortDate(value)}
                  tickLine={false}
                />
                <YAxis axisLine={false} tick={{ fill: "#a1a1aa", fontSize: 12 }} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 18,
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(7, 7, 7, 0.92)"
                  }}
                  labelFormatter={(label) => formatDate(label)}
                />
                <Line dataKey="calories" dot={false} stroke="#ff4d4f" strokeWidth={3} type="monotone" />
                <Line dataKey="protein" dot={false} stroke="#ffffff" strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Average Calories</p>
              <p className="mt-2 text-3xl text-zinc-100">{formatNumber(data?.averages.calories ?? 0)} kcal</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Average Protein</p>
              <p className="mt-2 text-3xl text-zinc-100">{formatNumber(data?.averages.protein ?? 0)} g</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Log History</p>
        <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Recent Days</h3>
        <div className="mt-6 space-y-3">
          {data?.logs.length ? (
            data.logs.map((log) => (
              <div key={log.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xl uppercase text-zinc-100">{formatDate(log.log_date)}</p>
                    <p className="mt-1 text-sm text-zinc-400">
                      {formatNumber(log.calories)} kcal · {formatNumber(log.protein)}g protein · {formatNumber(log.carbs)}g carbs · {formatNumber(log.fats)}g fats
                    </p>
                  </div>
                  <p className="text-sm text-zinc-500">Updated {formatDate(log.updated_at)}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
              No nutrition logs yet.
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

