import type { Request, Response } from "express";
import { injuryService } from "../services/injuryService";
import { injurySchema } from "../validators/injuryValidators";

export const injuryController = {
  async createInjury(request: Request, response: Response) {
    const payload = injurySchema.parse(request.body);
    const injury = await injuryService.addInjury(request.user!.userId, payload);
    response.status(201).json(injury);
  },

  async listInjuries(request: Request, response: Response) {
    const result = await injuryService.getInjurySummary(request.user!.userId);
    response.status(200).json(result);
  },

  async recover(request: Request, response: Response) {
    const injuryId = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
    const injury = await injuryService.recoverInjury(request.user!.userId, injuryId);
    response.status(200).json(injury);
  }
};
