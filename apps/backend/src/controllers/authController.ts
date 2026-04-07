import type { Request, Response } from "express";
import { authService } from "../services/authService";
import { loginSchema, registerSchema } from "../validators/authValidators";

export const authController = {
  async register(request: Request, response: Response) {
    const payload = registerSchema.parse(request.body);
    const result = await authService.register(payload.name, payload.email, payload.password);
    response.status(201).json(result);
  },

  async login(request: Request, response: Response) {
    const payload = loginSchema.parse(request.body);
    const result = await authService.login(payload.email, payload.password);
    response.status(200).json(result);
  },

  async me(request: Request, response: Response) {
    const result = await authService.getCurrentUser(request.user!.userId);
    response.status(200).json(result);
  }
};

