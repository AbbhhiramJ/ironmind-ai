import { env } from "../config/env";
import { nutritionModel } from "../models/nutritionModel";

function deriveNutritionStatus(calories: number, protein: number) {
  const calorieDelta = calories - env.MAINTENANCE_CALORIES;
  const energyState = calorieDelta < -150 ? "Deficit" : calorieDelta > 150 ? "Surplus" : "Maintenance";
  const proteinAdequate = protein >= env.PROTEIN_TARGET_GRAMS;

  return {
    energyState,
    calorieDelta,
    proteinAdequate,
    proteinTarget: env.PROTEIN_TARGET_GRAMS
  };
}

export const nutritionService = {
  async upsertLog(
    userId: string,
    input: {
      logDate: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
    }
  ) {
    const log = await nutritionModel.upsertNutritionLog({
      userId,
      logDate: input.logDate,
      calories: input.calories,
      protein: input.protein,
      carbs: input.carbs,
      fats: input.fats
    });

    return {
      ...log,
      status: deriveNutritionStatus(log.calories, log.protein)
    };
  },

  async getNutritionOverview(userId: string) {
    const [logs, latestLog] = await Promise.all([
      nutritionModel.getRecentLogs(userId),
      nutritionModel.getLatestLog(userId)
    ]);

    const latestStatus = latestLog ? deriveNutritionStatus(latestLog.calories, latestLog.protein) : null;
    const averageCalories =
      logs.length > 0 ? Math.round(logs.reduce((sum, log) => sum + log.calories, 0) / logs.length) : 0;
    const averageProtein =
      logs.length > 0 ? Math.round(logs.reduce((sum, log) => sum + log.protein, 0) / logs.length) : 0;

    return {
      latestLog,
      latestStatus,
      averages: {
        calories: averageCalories,
        protein: averageProtein
      },
      logs: logs.reverse()
    };
  }
};

