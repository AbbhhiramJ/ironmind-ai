"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, fetchApi } from "../../lib/api";
import { formatDate } from "../../lib/format";
import type { InjurySummary } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { GlassCard } from "../ui/GlassCard";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";

const severityOptions = ["Mild", "Moderate", "Severe"] as const;

export function InjuryDetailPanel() {
  const router = useRouter();
  const [data, setData] = useState<InjurySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    bodyPart: "Shoulder",
    injuryName: "",
    severity: "Moderate" as (typeof severityOptions)[number],
    notes: ""
  });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const response = await fetchApi<InjurySummary>("/injuries");
      setData(response);
      setError(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }

      setError(error instanceof Error ? error.message : "Unable to load injuries.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeInjuries = useMemo(() => data?.injuries.filter((injury) => injury.status === "Active") ?? [], [data]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await fetchApi("/injuries", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setForm({
        bodyPart: "Shoulder",
        injuryName: "",
        severity: "Moderate",
        notes: ""
      });
      await loadData();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Unable to save injury.");
    } finally {
      setSaving(false);
    }
  }

  async function recoverInjury(id: string) {
    try {
      await fetchApi(`/injuries/${id}/recover`, {
        method: "PATCH"
      });
      await loadData();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Unable to recover injury.");
    }
  }

  if (loading && !data) {
    return <LoadingState label="Loading injury center..." />;
  }

  if (error && !data) {
    return <EmptyState title="Injury Center Offline" description={error} />;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Rehab Mode"
        title="Injury Center"
        description="Track active injuries, recover old entries, and feed restriction logic for future exercise safety."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Add Injury</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Log A Restriction</h3>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Body Part</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                value={form.bodyPart}
                onChange={(event) => setForm((current) => ({ ...current, bodyPart: event.target.value }))}
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Injury Name</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                value={form.injuryName}
                onChange={(event) => setForm((current) => ({ ...current, injuryName: event.target.value }))}
                placeholder="Rotator cuff irritation"
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Severity</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                value={form.severity}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    severity: event.target.value as (typeof severityOptions)[number]
                  }))
                }
              >
                {severityOptions.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-500">Notes</span>
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                placeholder="Pain with overhead pressing past 90 degrees."
              />
            </label>
            {error ? <p className="text-sm text-iron-300">{error}</p> : null}
            <button
              className="rounded-2xl bg-iron-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-iron-400 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? "Saving..." : "Add Injury"}
            </button>
          </form>
        </GlassCard>

        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-iron-400">Active Monitoring</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Status Board</h3>
          <div className="mt-6 space-y-3">
            {data?.injuries.length ? (
              data.injuries.map((injury) => (
                <div key={injury.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xl uppercase text-zinc-100">{injury.injury_name}</p>
                      <p className="mt-1 text-sm text-zinc-400">
                        {injury.body_part} · {injury.severity} · {formatDate(injury.created_at)}
                      </p>
                      {injury.affected_muscles.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {injury.affected_muscles.map((muscle) => (
                            <span
                              key={muscle}
                              className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-zinc-300"
                            >
                              {muscle}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {injury.notes ? <p className="mt-3 text-sm text-zinc-400">{injury.notes}</p> : null}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] ${
                          injury.status === "Active"
                            ? "border border-iron-500/25 bg-iron-500/10 text-iron-200"
                            : "border border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                        }`}
                      >
                        {injury.status}
                      </span>
                      {injury.status === "Active" ? (
                        <button
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-200 transition hover:bg-white/10"
                          onClick={() => void recoverInjury(injury.id)}
                          type="button"
                        >
                          Mark Recovered
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-400">
                No injuries logged yet.
              </div>
            )}
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-black/30 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Rehab Summary</p>
            <p className="mt-2 text-4xl uppercase text-zinc-100">
              {activeInjuries.length > 0 ? `${activeInjuries.length} Active` : "All Clear"}
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

