import z from "zod";

export const pieceInputSchema = z.object({
  reference: z.string().trim().min(1, "La référence est requise"),
  name: z.string().trim().min(1, "Le nom est requis"),
  price: z.number().min(0),
  quantity: z.number().int().min(0),
  alertThreshold: z.number().int().min(0),
});
export type PieceInput = z.infer<typeof pieceInputSchema>;

export const pieceRecordSchema = z.object({
  id: z.string().uuid(),
  reference: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number(),
  alertThreshold: z.number(),
  active: z.boolean(),
});
export type PieceRecord = z.infer<typeof pieceRecordSchema>;
