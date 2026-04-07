import type { Request, Response } from "express";
import { plannerService } from "../services/plannerService";

export const plannerController = {
  async getPlanner(request: Request, response: Response) {
    const planner = await plannerService.getPlanner(request.user!.userId);
    response.status(200).json(planner);
  }
};

