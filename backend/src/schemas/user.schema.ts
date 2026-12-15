import z from "zod";

export const userInputSchema = z.object({
  email: z.string().trim().email("Email non valide ou format erroné"),
  name: z.string().trim().min(1, "Le nom est requis"),
  phone: z.string().trim().min(1, "Le numéro de téléphone est requis"),
  password: z
    .string()
    .min(12, "le mot de passe doit contenir au moins 12 caractères"),
});

export type UserInput = z.infer<typeof userInputSchema>;

export const userRecordSchema = z.object({
  id: z.number(),
  email: z.string().trim(),
  name: z.string().trim().min(1, "Le nom est requis"),
  phone: z.string().trim().min(1, "Le numéro de téléphone est requis"),
  password: z.string(),
});

export type UserRecord = z.infer<typeof userRecordSchema>;
