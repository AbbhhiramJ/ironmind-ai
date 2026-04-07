import type { Request, Response } from "express";
import { workoutService } from "../services/workoutService";
import { workoutSchema } from "../validators/workoutValidators";
import { parsePagination } from "../utils/pagination";

export const workoutController = {
  async createWorkout(request: Request, response: Response) {
    const payload = workoutSchema.parse(request.body);
    const workout = await workoutService.addWorkout(request.user!.userId, payload);
    response.status(201).json(workout);
  },

  async listExercises(request: Request, response: Response) {
    const exercises = await workoutService.listExerciseCatalog(request.user!.userId);
    response.status(200).json(exercises);
  },

  async getExerciseDetail(request: Request, response: Response) {
    const exerciseName = Array.isArray(request.params.name) ? request.params.name[0] : request.params.name;
    const { page, limit } = parsePagination(
      request.query.page as string | undefined,
      request.query.limit as string | undefined
    );
    const detail = await workoutService.getExerciseDetail(request.user!.userId, exerciseName, page, limit);
    response.status(200).json(detail);
  },

  async getMuscleDetail(request: Request, response: Response) {
    const muscleName = Array.isArray(request.params.name) ? request.params.name[0] : request.params.name;
    const detail = await workoutService.getMuscleDetail(request.user!.userId, muscleName);
    response.status(200).json(detail);
  }
};
