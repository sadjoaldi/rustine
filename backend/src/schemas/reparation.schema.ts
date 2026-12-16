import z from "zod";

export const quoteLineSchema = z.object({
  pieceId: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().min(0),
});
export type QuoteLine = z.infer<typeof quoteLineSchema>;

export const quoteSchema = z.object({
  laborPrice: z.number().min(0),
  lines: z.array(quoteLineSchema),
  total: z.number().min(0),
  sentAt: z.string(),
  expiresAt: z.string(),
});
export type Quote = z.infer<typeof quoteSchema>;

export const depotInputSchema = z.object({
  rendezVousId: z.string().uuid(),
  bikeStateAtArrival: z.string().trim().min(1, "Décris l'état du vélo"),
});

export type DepotInput = z.infer<typeof depotInputSchema>;

export const diagnosticInputSchema = z.object({
  diagnostic: z.string().trim().min(1, "Le diagnostic est requis"),
});

export const devisInputSchema = z.object({
  laborPrice: z.number().min(0),
  lines: z.array(
    z.object({ pieceId: z.string(), quantity: z.number().int().positive() }),
  ),
});
export type DevisInput = z.infer<typeof devisInputSchema>;

const statusEnum = z.enum([
  "depose",
  "diagnostic",
  "devis_envoye",
  "devis_accepte",
  "devis_refuse",
  "en_reparation",
  "prete",
  "restituee",
]);

export const reparationRecordSchema = z.object({
  id: z.string().uuid(),
  rendezVousId: z.string(),
  clientId: z.string(),
  mecanicienId: z.string(),
  status: statusEnum,
  bikeStateAtArrival: z.string(),
  diagnostic: z.string().nullable(),
  quote: quoteSchema.nullable(),
  statusHistory: z.array(
    z.object({ status: statusEnum, at: z.string(), byUserId: z.string() }),
  ),
});
export type ReparationRecord = z.infer<typeof reparationRecordSchema>;
