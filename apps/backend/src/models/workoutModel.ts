import { pool } from "../db/pool";
import type { WorkoutRecord } from "../types";

interface CreateWorkoutInput {
  userId: string;
  exerciseName: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  sets: number;
  reps: number;
  weight: number;
  estimatedOneRepMax: number;
  volume: number;
}

export const workoutModel = {
  async createWorkout(input: CreateWorkoutInput) {
    const { rows } = await pool.query<WorkoutRecord>(
      `INSERT INTO workouts (
         user_id, exercise_name, primary_muscle, secondary_muscles,
         sets, reps, weight, estimated_1rm, volume
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *;`,
      [
        input.userId,
        input.exerciseName,
        input.primaryMuscle,
        input.secondaryMuscles,
        input.sets,
        input.reps,
        input.weight,
        input.estimatedOneRepMax,
        input.volume
      ]
    );

    return rows[0];
  },

  async getExerciseMapping(exerciseName: string) {
    const { rows } = await pool.query<{
      exercise_name: string;
      primary_muscle: string;
      secondary_muscles: string[];
    }>(
      `SELECT exercise_name, primary_muscle, secondary_muscles
       FROM exercise_mappings
       WHERE LOWER(exercise_name) = LOWER($1)
       LIMIT 1;`,
      [exerciseName]
    );

    return rows[0] ?? null;
  },

  async listExerciseCatalog(userId: string) {
    const { rows } = await pool.query<{
      exercise_name: string;
      primary_muscle: string;
      secondary_muscles: string[];
      session_count: string;
      best_1rm: string | null;
      latest_1rm: string | null;
    }>(
      `SELECT
         em.exercise_name,
         em.primary_muscle,
         em.secondary_muscles,
         COUNT(w.id)::text AS session_count,
         MAX(w.estimated_1rm)::text AS best_1rm,
         (
           SELECT w2.estimated_1rm::text
           FROM workouts w2
           WHERE w2.user_id = $1 AND LOWER(w2.exercise_name) = LOWER(em.exercise_name)
           ORDER BY w2.created_at DESC
           LIMIT 1
         ) AS latest_1rm
       FROM exercise_mappings em
       LEFT JOIN workouts w
         ON LOWER(w.exercise_name) = LOWER(em.exercise_name)
        AND w.user_id = $1
       GROUP BY em.exercise_name, em.primary_muscle, em.secondary_muscles
       ORDER BY COUNT(w.id) DESC, em.exercise_name ASC;`,
      [userId]
    );

    return rows;
  },

  async getRecentWorkouts(userId: string, limit = 8) {
    const { rows } = await pool.query<WorkoutRecord>(
      `SELECT *
       FROM workouts
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2;`,
      [userId, limit]
    );

    return rows;
  },

  async getTotalVolume(userId: string) {
    const { rows } = await pool.query<{ total_volume: string }>(
      `SELECT COALESCE(SUM(volume), 0)::text AS total_volume
       FROM workouts
       WHERE user_id = $1;`,
      [userId]
    );

    return Number(rows[0]?.total_volume ?? 0);
  },

  async getWeeklyVolumeAggregation(userId: string, weeks = 8) {
    const { rows } = await pool.query<{ week_start: string; volume: string }>(
      `SELECT
         DATE_TRUNC('week', created_at)::date::text AS week_start,
         COALESCE(SUM(volume), 0)::text AS volume
       FROM workouts
       WHERE user_id = $1
         AND created_at >= DATE_TRUNC('week', NOW()) - ($2::int * INTERVAL '1 week')
       GROUP BY DATE_TRUNC('week', created_at)
       ORDER BY DATE_TRUNC('week', created_at) ASC;`,
      [userId, weeks]
    );

    return rows.map((row) => ({
      weekStart: row.week_start,
      volume: Number(row.volume)
    }));
  },

  async getCurrentAndPreviousWeekVolume(userId: string) {
    const { rows } = await pool.query<{ period: string; volume: string }>(
      `SELECT
         CASE
           WHEN created_at >= DATE_TRUNC('week', NOW()) THEN 'current'
           WHEN created_at >= DATE_TRUNC('week', NOW()) - INTERVAL '1 week'
             AND created_at < DATE_TRUNC('week', NOW()) THEN 'previous'
         END AS period,
         COALESCE(SUM(volume), 0)::text AS volume
       FROM workouts
       WHERE user_id = $1
         AND created_at >= DATE_TRUNC('week', NOW()) - INTERVAL '1 week'
       GROUP BY 1;`,
      [userId]
    );

    const current = rows.find((row) => row.period === "current");
    const previous = rows.find((row) => row.period === "previous");

    return {
      current: Number(current?.volume ?? 0),
      previous: Number(previous?.volume ?? 0)
    };
  },

  async getRecentTrainingLoad(userId: string) {
    const { rows } = await pool.query<{
      training_days: string;
      average_1rm: string;
      average_volume: string;
    }>(
      `SELECT
         COUNT(DISTINCT DATE(created_at))::text AS training_days,
         COALESCE(AVG(estimated_1rm), 0)::text AS average_1rm,
         COALESCE(AVG(volume), 0)::text AS average_volume
       FROM workouts
       WHERE user_id = $1
         AND created_at >= NOW() - INTERVAL '7 days';`,
      [userId]
    );

    return {
      trainingDays: Number(rows[0]?.training_days ?? 0),
      averageOneRepMax: Number(rows[0]?.average_1rm ?? 0),
      averageVolume: Number(rows[0]?.average_volume ?? 0)
    };
  },

  async getLifetimeTrainingLoad(userId: string) {
    const { rows } = await pool.query<{
      average_1rm: string;
      total_sessions: string;
      active_weeks: string;
    }>(
      `SELECT
         COALESCE(AVG(estimated_1rm), 0)::text AS average_1rm,
         COUNT(*)::text AS total_sessions,
         GREATEST(COUNT(DISTINCT DATE_TRUNC('week', created_at)), 1)::text AS active_weeks
       FROM workouts
       WHERE user_id = $1;`,
      [userId]
    );

    return {
      averageOneRepMax: Number(rows[0]?.average_1rm ?? 0),
      totalSessions: Number(rows[0]?.total_sessions ?? 0),
      activeWeeks: Number(rows[0]?.active_weeks ?? 1)
    };
  },

  async getExerciseSessionPage(userId: string, exerciseName: string, limit: number, offset: number) {
    const sessionsPromise = pool.query<WorkoutRecord>(
      `SELECT *
       FROM workouts
       WHERE user_id = $1
         AND LOWER(exercise_name) = LOWER($2)
       ORDER BY created_at DESC
       LIMIT $3 OFFSET $4;`,
      [userId, exerciseName, limit, offset]
    );

    const countPromise = pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total
       FROM workouts
       WHERE user_id = $1
         AND LOWER(exercise_name) = LOWER($2);`,
      [userId, exerciseName]
    );

    const [sessionsResult, countResult] = await Promise.all([sessionsPromise, countPromise]);

    return {
      sessions: sessionsResult.rows,
      total: Number(countResult.rows[0]?.total ?? 0)
    };
  },

  async getExerciseStats(userId: string, exerciseName: string) {
    const { rows } = await pool.query<{
      total_volume: string;
      weekly_volume: string;
      monthly_volume: string;
      lifetime_volume: string;
      best_1rm: string;
      latest_1rm: string;
      first_1rm: string;
      session_count: string;
      sessions_last_30_days: string;
      primary_muscle: string;
      secondary_muscles: string[];
    }>(
      `SELECT
         COALESCE(SUM(volume), 0)::text AS total_volume,
         COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN volume ELSE 0 END), 0)::text AS weekly_volume,
         COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN volume ELSE 0 END), 0)::text AS monthly_volume,
         COALESCE(SUM(volume), 0)::text AS lifetime_volume,
         COALESCE(MAX(estimated_1rm), 0)::text AS best_1rm,
         COALESCE((
           SELECT estimated_1rm::text
           FROM workouts w2
           WHERE w2.user_id = $1 AND LOWER(w2.exercise_name) = LOWER($2)
           ORDER BY created_at DESC
           LIMIT 1
         ), '0') AS latest_1rm,
         COALESCE((
           SELECT estimated_1rm::text
           FROM workouts w3
           WHERE w3.user_id = $1 AND LOWER(w3.exercise_name) = LOWER($2)
           ORDER BY created_at ASC
           LIMIT 1
         ), '0') AS first_1rm,
         COUNT(*)::text AS session_count,
         COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 ELSE 0 END), 0)::text AS sessions_last_30_days,
         COALESCE(MAX(primary_muscle), 'Unknown') AS primary_muscle,
         COALESCE((
           SELECT secondary_muscles
           FROM workouts w4
           WHERE w4.user_id = $1 AND LOWER(w4.exercise_name) = LOWER($2)
           ORDER BY created_at DESC
           LIMIT 1
         ), '{}') AS secondary_muscles
       FROM workouts
       WHERE user_id = $1
         AND LOWER(exercise_name) = LOWER($2);`,
      [userId, exerciseName]
    );

    return rows[0] ?? null;
  },

  async getExerciseTrendPoints(userId: string, exerciseName: string, limit = 12) {
    const { rows } = await pool.query<{ created_at: string; estimated_1rm: string; volume: string }>(
      `SELECT created_at::text, estimated_1rm::text, volume::text
       FROM workouts
       WHERE user_id = $1
         AND LOWER(exercise_name) = LOWER($2)
       ORDER BY created_at DESC
       LIMIT $3;`,
      [userId, exerciseName, limit]
    );

    return rows.reverse().map((row) => ({
      date: row.created_at,
      estimatedOneRepMax: Number(row.estimated_1rm),
      volume: Number(row.volume)
    }));
  },

  async getMuscleOverview(userId: string, muscleName: string) {
    const { rows } = await pool.query<{
      exercise_name: string;
      total_volume: string;
      session_count: string;
      best_1rm: string;
      latest_session: string | null;
    }>(
      `SELECT
         exercise_name,
         COALESCE(SUM(volume), 0)::text AS total_volume,
         COUNT(*)::text AS session_count,
         COALESCE(MAX(estimated_1rm), 0)::text AS best_1rm,
         MAX(created_at)::text AS latest_session
       FROM workouts
       WHERE user_id = $1
         AND (
           LOWER(primary_muscle) = LOWER($2)
           OR EXISTS (
             SELECT 1
             FROM UNNEST(secondary_muscles) AS value
             WHERE LOWER(value) = LOWER($2)
           )
         )
       GROUP BY exercise_name
       ORDER BY COALESCE(SUM(volume), 0) DESC, exercise_name ASC;`,
      [userId, muscleName]
    );

    return rows;
  }
};
