import z from "zod";

export const settingsSchema = z.object({
  openHour: z.number().int().min(0).max(23),
  closeHour: z.number().int().min(0).max(23),
  activePostes: z.number().int().min(0).max(3),
});
export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  openHour: 9,
  closeHour: 18,
  activePostes: 3,
};
