import { Activity, AlertTriangle, BrainCircuit, ShieldPlus, TrendingUp } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";
import { formatNumber, formatPercent } from "../../lib/format";
import type { GlobalAnalytics } from "../../lib/types";

const cards = [
  {
    key: "totalVolume",
    label: "Total Volume",
    icon: Activity,
    formatter: (value: number) => `${formatNumber(value)} kg`
  },
  {
    key: "weeklyVolume",
    label: "Weekly Volume",
    icon: TrendingUp,
    formatter: (value: number) => `${formatNumber(value)} kg`
  },
  {
    key: "weeklySpikePercentage",
    label: "Weekly Spike",
    icon: AlertTriangle,
    formatter: (value: number) => formatPercent(value)
  },
  {
    key: "fatigueIndex",
    label: "Fatigue Index",
    icon: BrainCircuit,
    formatter: (value: number) => `${formatNumber(value)}/100`
  }
] as const;

export function AnalyticsCards({ analytics }: { analytics: GlobalAnalytics }) {
  return (
    <div className="grid gap-4 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = analytics[card.key];

        return (
          <GlassCard key={card.key} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">{card.label}</p>
              <div className="rounded-full border border-iron-500/20 bg-iron-500/10 p-2 text-iron-300">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-5 text-4xl uppercase leading-none text-zinc-100">{card.formatter(value)}</p>
          </GlassCard>
        );
      })}
      <GlassCard className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Recovery State</p>
          <div className="rounded-full border border-iron-500/20 bg-iron-500/10 p-2 text-iron-300">
            <ShieldPlus className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-5 text-4xl uppercase leading-none text-zinc-100">{analytics.fatigueLevel}</p>
        <p className="mt-3 text-sm text-zinc-400">
          {analytics.rehabMode ? "Rehab mode active with exercise restrictions." : "No active injury restrictions."}
        </p>
      </GlassCard>
    </div>
  );
}

