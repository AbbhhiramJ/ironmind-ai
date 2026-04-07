import { analyticsService } from "./analyticsService";
import { injuryService } from "./injuryService";
import { nutritionService } from "./nutritionService";
import { plannerService } from "./plannerService";
import { workoutService } from "./workoutService";

export const dashboardService = {
  async getOverview(userId: string) {
    const [analytics, injuries, nutrition, exercises, recentWorkouts, planner] = await Promise.all([
      analyticsService.getGlobalAnalytics(userId),
      injuryService.getInjurySummary(userId),
      nutritionService.getNutritionOverview(userId),
      workoutService.listExerciseCatalog(userId),
      workoutService.getRecentWorkouts(userId),
      plannerService.getPlanner(userId)
    ]);

    return {
      analytics,
      injuries,
      nutrition,
      exercises,
      recentWorkouts,
      planner
    };
  }
};

