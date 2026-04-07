import { injuryService } from "./injuryService";
import { workoutModel } from "../models/workoutModel";
import { AppError } from "../utils/AppError";

function calculateEstimatedOneRepMax(weight: number, reps: number) {
  return Number((weight * (1 + reps / 30)).toFixed(2));
}

function calculateVolume(sets: number, reps: number, weight: number) {
  return Number((sets * reps * weight).toFixed(2));
}

function calculateGrowthPercentage(firstValue: number, latestValue: number) {
  if (!firstValue) {
    return 0;
  }

  return Number((((latestValue - firstValue) / firstValue) * 100).toFixed(2));
}

function deriveIntensityTrend(points: Array<{ estimatedOneRepMax: number }>) {
  if (points.length < 4) {
    return "Stable";
  }

  const midpoint = Math.floor(points.length / 2);
  const firstAverage =
    points.slice(0, midpoint).reduce((sum, point) => sum + point.estimatedOneRepMax, 0) / midpoint;
  const secondHalf = points.slice(midpoint);
  const secondAverage =
    secondHalf.reduce((sum, point) => sum + point.estimatedOneRepMax, 0) / Math.max(secondHalf.length, 1);

  const delta = secondAverage - firstAverage;
  if (delta > 2) {
    return "Rising";
  }
  if (delta < -2) {
    return "Falling";
  }
  return "Stable";
}

export const workoutService = {
  async addWorkout(
    userId: string,
    input: {
      exerciseName: string;
      sets: number;
      reps: number;
      weight: number;
    }
  ) {
    const mapping = await workoutModel.getExerciseMapping(input.exerciseName);
    const estimatedOneRepMax = calculateEstimatedOneRepMax(input.weight, input.reps);
    const volume = calculateVolume(input.sets, input.reps, input.weight);

    return workoutModel.createWorkout({
      userId,
      exerciseName: input.exerciseName,
      primaryMuscle: mapping?.primary_muscle ?? "Unknown",
      secondaryMuscles: mapping?.secondary_muscles ?? [],
      sets: input.sets,
      reps: input.reps,
      weight: input.weight,
      estimatedOneRepMax,
      volume
    });
  },

  async listExerciseCatalog(userId: string) {
    const [catalog, restrictedMuscles] = await Promise.all([
      workoutModel.listExerciseCatalog(userId),
      injuryService.getActiveRestrictionMuscles(userId)
    ]);

    return catalog.map((entry) => {
      const isRestricted =
        restrictedMuscles.includes(entry.primary_muscle) ||
        entry.secondary_muscles.some((muscle) => restrictedMuscles.includes(muscle));

      return {
        name: entry.exercise_name,
        primaryMuscle: entry.primary_muscle,
        secondaryMuscles: entry.secondary_muscles,
        sessionCount: Number(entry.session_count),
        bestOneRepMax: Number(entry.best_1rm ?? 0),
        latestOneRepMax: Number(entry.latest_1rm ?? 0),
        isRestricted
      };
    });
  },

  async getExerciseDetail(userId: string, exerciseName: string, page: number, limit: number) {
    const [stats, sessionPage, trendPoints] = await Promise.all([
      workoutModel.getExerciseStats(userId, exerciseName),
      workoutModel.getExerciseSessionPage(userId, exerciseName, limit, (page - 1) * limit),
      workoutModel.getExerciseTrendPoints(userId, exerciseName)
    ]);

    if (!stats || Number(stats.session_count) === 0) {
      throw new AppError("Exercise history not found.", 404);
    }

    const growthPercentage = calculateGrowthPercentage(Number(stats.first_1rm), Number(stats.latest_1rm));
    const intensityTrend = deriveIntensityTrend(trendPoints);

    return {
      exercise: exerciseName,
      stats: {
        primaryMuscle: stats.primary_muscle,
        secondaryMuscles: stats.secondary_muscles,
        weeklyVolume: Number(stats.weekly_volume),
        monthlyVolume: Number(stats.monthly_volume),
        lifetimeVolume: Number(stats.lifetime_volume),
        growthPercentage,
        frequency: Number(stats.sessions_last_30_days),
        bestOneRepMax: Number(stats.best_1rm),
        latestOneRepMax: Number(stats.latest_1rm),
        intensityTrend,
        trendPoints
      },
      sessions: sessionPage.sessions.map((session) => ({
        id: session.id,
        sets: session.sets,
        reps: session.reps,
        weight: Number(session.weight),
        volume: Number(session.volume),
        estimatedOneRepMax: Number(session.estimated_1rm),
        createdAt: session.created_at
      })),
      pagination: {
        page,
        limit,
        total: sessionPage.total,
        hasMore: page * limit < sessionPage.total
      }
    };
  },

  async getRecentWorkouts(userId: string) {
    const workouts = await workoutModel.getRecentWorkouts(userId);
    return workouts.map((workout) => ({
      id: workout.id,
      exerciseName: workout.exercise_name,
      sets: workout.sets,
      reps: workout.reps,
      weight: Number(workout.weight),
      estimatedOneRepMax: Number(workout.estimated_1rm),
      volume: Number(workout.volume),
      createdAt: workout.created_at,
      primaryMuscle: workout.primary_muscle
    }));
  },

  async getMuscleDetail(userId: string, muscleName: string) {
    const [entries, restrictedMuscles] = await Promise.all([
      workoutModel.getMuscleOverview(userId, muscleName),
      injuryService.getActiveRestrictionMuscles(userId)
    ]);

    return {
      muscle: muscleName,
      isInjured: restrictedMuscles.includes(muscleName),
      exercises: entries.map((entry) => ({
        exerciseName: entry.exercise_name,
        totalVolume: Number(entry.total_volume),
        sessionCount: Number(entry.session_count),
        bestOneRepMax: Number(entry.best_1rm),
        latestSession: entry.latest_session
      }))
    };
  }
};

