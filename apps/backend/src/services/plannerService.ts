import { analyticsService } from "./analyticsService";
import { injuryService } from "./injuryService";
import { nutritionService } from "./nutritionService";
import { workoutService } from "./workoutService";

export const plannerService = {
  async getPlanner(userId: string) {
    const [analytics, injuries, nutrition, exercises] = await Promise.all([
      analyticsService.getGlobalAnalytics(userId),
      injuryService.getInjurySummary(userId),
      nutritionService.getNutritionOverview(userId),
      workoutService.listExerciseCatalog(userId)
    ]);

    const restrictedExercises = exercises.filter((exercise) => exercise.isRestricted).map((exercise) => exercise.name);
    const nextAction =
      analytics.fatigueLevel === "High"
        ? "Deload"
        : analytics.fatigueLevel === "Moderate"
          ? "Maintain"
          : "Progress";

    const blocks = [
      {
        title: "Load Strategy",
        description:
          nextAction === "Deload"
            ? "Pull volume and intensity down for 5-7 days to let fatigue fall."
            : nextAction === "Maintain"
              ? "Hold your current top sets steady and bias recovery quality."
              : "Push one main lift with a small progression while keeping form strict."
      },
      {
        title: "Recovery",
        description: injuries.rehabMode
          ? "Rehab mode is active. Prioritize pain-free ranges and swap out restricted patterns."
          : "No active injury restrictions detected. Keep warm-ups and mobility consistent."
      },
      {
        title: "Nutrition",
        description:
          nutrition.latestStatus?.energyState === "Deficit"
            ? "Increase calories around training to reduce recovery debt."
            : nutrition.latestStatus?.energyState === "Surplus"
              ? "Energy intake supports growth. Keep protein high and distribute carbs around sessions."
              : "Nutrition is close to maintenance. Maintain protein and hydration for performance."
      }
    ];

    return {
      nextAction,
      rehabMode: injuries.rehabMode,
      restrictedExercises,
      recommendations: analytics.recommendations,
      blocks
    };
  }
};

