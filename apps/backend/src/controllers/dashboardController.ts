import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboardService";

export const dashboardController = {
  async getOverview(request: Request, response: Response) {
    const overview = await dashboardService.getOverview(request.user!.userId);
    response.status(200).json(overview);
  }
};

