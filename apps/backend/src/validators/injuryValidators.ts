import { z } from "zod";

export const injurySchema = z.object({
  bodyPart: z.string().min(2).max(80),
  injuryName: z.string().min(2).max(120),
  severity: z.enum(["Mild", "Moderate", "Severe"]),
  notes: z.string().max(600).default("")
});

