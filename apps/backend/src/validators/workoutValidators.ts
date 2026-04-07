import { z } from "zod";

export const workoutSchema = z.object({
  exerciseName: z.string().min(2).max(120),
  sets: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(100),
  weight: z.number().min(0).max(1000)
});

