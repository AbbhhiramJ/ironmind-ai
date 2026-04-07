import { z } from "zod";

export const nutritionSchema = z.object({
  logDate: z.string().date(),
  calories: z.number().int().min(0).max(10000),
  protein: z.number().int().min(0).max(1000),
  carbs: z.number().int().min(0).max(1000),
  fats: z.number().int().min(0).max(1000)
});

