import z from "zod";

export const bookingInputSchema = z.object({
  prestationId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  bikeDescription: z.string().trim().min(1, "Décris ton vélo et le problème"),
});
export type BookingInput = z.infer<typeof bookingInputSchema>;

export const rendezVousRecordSchema = z.object({
  id: z.string().uuid(),
  clientId: z.string(),
  prestationId: z.string(),
  posteId: z.number(),
  date: z.string(),
  startTime: z.string(),
  durationMinutes: z.number(),
  bikeDescription: z.string(),
  status: z.enum(["a_venir", "annule"]),
});
export type RendezVousRecord = z.infer<typeof rendezVousRecordSchema>;
