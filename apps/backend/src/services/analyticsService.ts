import { injuryService } from "./injuryService";
import { nutritionService } from "./nutritionService";
import { workoutModel } from "../models/workoutModel";

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function round(value: number) {
  return Number(value.toFixed(2));
}

function deriveFatigueLevel(fatigueIndex: number) {
  if (fatigueIndex >= 65) {
    return "High";
  }
  if (fatigueIndex >= 35) {
    return "Moderate";
  }
  return "Low";
}

function growthLooksStagnant(latestOneRepMax: number, bestOneRepMax: number) {
  if (bestOneRepMax === 0) {
    return false;
  }

  return latestOneRepMax / bestOneRepMax < 0.97;
}

export const analyticsService = {
  async getGlobalAnalytics(userId: string) {
    const [
      totalVolume,
      weeklyAggregation,
      currentVsPrevious,
      recentLoad,
      lifetimeLoad,
      injurySummary,
      nutritionOverview
    ] = await Promise.all([
      workoutModel.getTotalVolume(userId),
      workoutModel.getWeeklyVolumeAggregation(userId),
      workoutModel.getCurrentAndPreviousWeekVolume(userId),
      workoutModel.getRecentTrainingLoad(userId),
      workoutModel.getLifetimeTrainingLoad(userId),
      injuryService.getInjurySummary(userId),
      nutritionService.getNutritionOverview(userId)
    ]);

    const weeklyVolume = currentVsPrevious.current;
    const previousWeekVolume = currentVsPrevious.previous;
    const spikePercentage =
      previousWeekVolume > 0 ? ((weeklyVolume - previousWeekVolume) / previousWeekVolume) * 100 : 0;
    const weeklySpikeDetected = previousWeekVolume > 0 && spikePercentage > 20;

    const intensityRatio =
      lifetimeLoad.averageOneRepMax > 0 ? recentLoad.averageOneRepMax / lifetimeLoad.averageOneRepMax : 0;
    const nutritionPenalty =
      nutritionOverview.latestStatus?.energyState === "Deficit" && !nutritionOverview.latestStatus.proteinAdequate
        ? 18
        : nutritionOverview.latestStatus?.energyState === "Deficit"
          ? 10
          : !nutritionOverview.latestStatus?.proteinAdequate && nutritionOverview.latestStatus
            ? 8
            : 0;
    const fatigueIndex = clamp(
      recentLoad.trainingDays * 8 +
        Math.max(spikePercentage, 0) * 0.8 +
        intensityRatio * 20 +
        injurySummary.activeCount * 12 +
        nutritionPenalty,
      0,
      100
    );
    const fatigueLevel = deriveFatigueLevel(fatigueIndex);

    const recommendations = [];

    if (fatigueLevel === "High") {
      recommendations.push({
        type: "deload",
        title: "High fatigue detected",
        message: "Reduce training load by 10-20% and prioritize recovery work this week."
      });
    } else if (fatigueLevel === "Moderate") {
      recommendations.push({
        type: "maintain",
        title: "Moderate fatigue",
        message: "Maintain current training loads and watch recovery markers before progressing."
      });
    } else {
      recommendations.push({
        type: "progress",
        title: "Recovery capacity looks strong",
        message: "You can push for small load or rep progressions on your main lifts."
      });
    }

    if (injurySummary.rehabMode) {
      recommendations.push({
        type: "rehab",
        title: "Rehab mode active",
        message: "Keep intensity conservative and avoid exercises mapped to currently affected muscles."
      });
    }

    if (nutritionOverview.latestStatus && !nutritionOverview.latestStatus.proteinAdequate) {
      recommendations.push({
        type: "nutrition",
        title: "Protein below target",
        message: `Aim for at least ${nutritionOverview.latestStatus.proteinTarget}g protein to support recovery.`
      });
    }

    return {
      totalVolume: round(totalVolume),
      weeklyVolume: round(weeklyVolume),
      weeklyAggregation: weeklyAggregation.map((entry) => ({
        weekStart: entry.weekStart,
        volume: round(entry.volume)
      })),
      weeklySpikeDetected,
      weeklySpikePercentage: round(spikePercentage),
      fatigueIndex: round(fatigueIndex),
      fatigueLevel,
      rehabMode: injurySummary.rehabMode,
      recommendations
    };
  },

  async getExerciseAnalytics(userId: string, exerciseName: string) {
    const detail = await workoutModel.getExerciseStats(userId, exerciseName);
    const trendPoints = await workoutModel.getExerciseTrendPoints(userId, exerciseName);

    if (!detail) {
      return null;
    }

    const bestOneRepMax = Number(detail.best_1rm);
    const latestOneRepMax = Number(detail.latest_1rm);
    const firstOneRepMax = Number(detail.first_1rm);
    const growthPercentage =
      firstOneRepMax > 0 ? round(((latestOneRepMax - firstOneRepMax) / firstOneRepMax) * 100) : 0;
    const intensityTrend =
      trendPoints.length < 4
        ? "Stable"
        : trendPoints[trendPoints.length - 1].estimatedOneRepMax > trendPoints[0].estimatedOneRepMax
          ? "Rising"
          : trendPoints[trendPoints.length - 1].estimatedOneRepMax < trendPoints[0].estimatedOneRepMax
            ? "Falling"
            : "Stable";

    const recommendations = [];

    if (growthLooksStagnant(latestOneRepMax, bestOneRepMax)) {
      recommendations.push({
        type: "progression",
        title: "Growth is flattening",
        message: "Add a small rep target or 2.5-5% load increase when technique remains sharp."
      });
    }

    return {
      growthPercentage,
      bestOneRepMax,
      totalVolume: Number(detail.total_volume),
      frequency: Number(detail.sessions_last_30_days),
      intensityTrend,
      recommendations
    };
  }
};

