"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatNumber, formatShortDate } from "../../lib/format";
import { GlassCard } from "../ui/GlassCard";
import type { WeeklyVolumePoint } from "../../lib/types";

export function WeeklyVolumeChart({ data }: { data: WeeklyVolumePoint[] }) {
  return (
    <GlassCard className="p-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-iron-400">Volume Engine</p>
          <h3 className="mt-2 text-4xl uppercase leading-none text-zinc-100">Weekly Load Curve</h3>
        </div>
        <p className="text-sm text-zinc-400">Last {Math.max(data.length, 1)} training weeks</p>
      </div>

      <div className="mt-8 h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="volumeGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#ff4d4f" stopOpacity={0.65} />
                <stop offset="100%" stopColor="#ff4d4f" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="weekStart"
              tick={{ fill: "#9f9fa9", fontSize: 12 }}
              tickFormatter={(value) => formatShortDate(value)}
              tickLine={false}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "#9f9fa9", fontSize: 12 }}
              tickFormatter={(value) => formatNumber(value)}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 18,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(7, 7, 7, 0.92)",
                backdropFilter: "blur(18px)"
              }}
              formatter={(value: number) => `${formatNumber(value)} kg`}
              labelFormatter={(label) => `Week of ${formatShortDate(label)}`}
            />
            <Area
              dataKey="volume"
              fill="url(#volumeGradient)"
              stroke="#ff4d4f"
              strokeWidth={3}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

