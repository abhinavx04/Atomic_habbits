import { z } from "zod/v4";

export const habitSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be under 100 characters"),
  identity: z
    .string()
    .min(1, "Identity statement is required")
    .max(200, "Keep it concise"),
  reward: z.string().max(200, "Keep it concise").default(""),
  cue: z.string().max(200, "Keep it concise").default(""),
  minimumVersion: z.string().max(200, "Keep it concise").default(""),
  type: z.enum(["good", "bad"]),
});

export type HabitSchemaData = z.infer<typeof habitSchema>;
