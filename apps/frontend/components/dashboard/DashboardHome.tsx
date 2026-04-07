"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, fetchApi } from "../../lib/api";
import type { DashboardOverview } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { LoadingState } from "../ui/LoadingState";
import { SectionHeading } from "../ui/SectionHeading";
import { AddWorkoutForm } from "./AddWorkoutForm";
import { AnalyticsCards } from "./AnalyticsCards";
import { ExerciseSelector } from "./ExerciseSelector";
import { InjuryPanel } from "./InjuryPanel";
import { NutritionSnapshot } from "./NutritionSnapshot";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { RecentWorkoutsList } from "./RecentWorkoutsList";
import { WeeklyVolumeChart } from "./WeeklyVolumeChart";

export function DashboardHome() {
  const router = useRouter();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchApi<DashboardOverview>("/dashboard/overview");
      setOverview(data);
      setError(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setError(error instanceof Error ? error.message : "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading && !overview) {
    return <LoadingState label="Loading dashboard systems..." />;
  }

  if (error && !overview) {
    return <EmptyState title="Dashboard Unavailable" description={error} />;
  }

  if (!overview) {
    return <EmptyState title="No Data" description="The dashboard did not return any data." />;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Training Command"
        title="Dashboard City"
        description="Track strength, recovery, rehab, and nutrition from one persistent command center."
      />

      <AnalyticsCards analytics={overview.analytics} />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <WeeklyVolumeChart data={overview.analytics.weeklyAggregation} />
        <RecommendationsPanel planner={overview.planner} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <AddWorkoutForm exercises={overview.exercises} onCreated={loadOverview} />
        <InjuryPanel injuries={overview.injuries} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <NutritionSnapshot nutrition={overview.nutrition} />
        <RecentWorkoutsList workouts={overview.recentWorkouts} />
      </div>

      <ExerciseSelector exercises={overview.exercises} />
    </div>
  );
}

