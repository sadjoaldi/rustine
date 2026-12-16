import type { Settings } from "../schemas/settings.schema.js";

export interface SettingsRepository {
  get(): Promise<Settings>;
  update(changes: Partial<Settings>): Promise<Settings>;
}
