import type { Request, Response } from "express";
import { analyticsService } from "../services/analyticsService";

export const analyticsController = {
  async getGlobalAnalytics(request: Request, response: Response) {
    const analytics = await analyticsService.getGlobalAnalytics(request.user!.userId);
    response.status(200).json(analytics);
  },

  async getExerciseAnalytics(request: Request, response: Response) {
    const exerciseName = Array.isArray(request.params.name) ? request.params.name[0] : request.params.name;
    const analytics = await analyticsService.getExerciseAnalytics(request.user!.userId, exerciseName);
    response.status(200).json(analytics);
  }
};
