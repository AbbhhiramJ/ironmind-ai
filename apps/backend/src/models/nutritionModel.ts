import { pool } from "../db/pool";

interface UpsertNutritionInput {
  userId: string;
  logDate: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export const nutritionModel = {
  async upsertNutritionLog(input: UpsertNutritionInput) {
    const { rows } = await pool.query<{
      id: string;
      log_date: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
      updated_at: string;
    }>(
      `INSERT INTO nutrition_logs (user_id, log_date, calories, protein, carbs, fats)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, log_date)
       DO UPDATE
       SET calories = EXCLUDED.calories,
           protein = EXCLUDED.protein,
           carbs = EXCLUDED.carbs,
           fats = EXCLUDED.fats,
           updated_at = NOW()
       RETURNING *;`,
      [input.userId, input.logDate, input.calories, input.protein, input.carbs, input.fats]
    );

    return rows[0];
  },

  async getRecentLogs(userId: string, days = 14) {
    const { rows } = await pool.query<{
      id: string;
      log_date: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
      updated_at: string;
    }>(
      `SELECT *
       FROM nutrition_logs
       WHERE user_id = $1
         AND log_date >= CURRENT_DATE - $2::int
       ORDER BY log_date DESC;`,
      [userId, days]
    );

    return rows;
  },

  async getLatestLog(userId: string) {
    const { rows } = await pool.query<{
      id: string;
      log_date: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
      updated_at: string;
    }>(
      `SELECT *
       FROM nutrition_logs
       WHERE user_id = $1
       ORDER BY log_date DESC
       LIMIT 1;`,
      [userId]
    );

    return rows[0] ?? null;
  }
};

