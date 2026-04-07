import type { Request, Response } from "express";
import { nutritionService } from "../services/nutritionService";
import { nutritionSchema } from "../validators/nutritionValidators";

export const nutritionController = {
  async upsertLog(request: Request, response: Response) {
    const payload = nutritionSchema.parse(request.body);
    const log = await nutritionService.upsertLog(request.user!.userId, payload);
    response.status(201).json(log);
  },

  async getOverview(request: Request, response: Response) {
    const overview = await nutritionService.getNutritionOverview(request.user!.userId);
    response.status(200).json(overview);
  }
};

