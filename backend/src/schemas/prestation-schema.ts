import z from "zod";

export const prestationInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis"),
  description: z.string().trim().default(""),
  durationMinutes: z
    .number()
    .int()
    .positive()
    .refine(
      (v) => v % 30 === 0,
      "La durée doit être un multiple de 30 minutes",
    ),
  price: z.number().min(0, "Le prix doit être positif ou nul"),
});
export type PrestationInput = z.infer<typeof prestationInputSchema>;

export const prestationRecordSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  durationMinutes: z.number(),
  price: z.number(),
  active: z.boolean(),
});
export type PrestationRecord = z.infer<typeof prestationRecordSchema>;
