import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import {
  DEFAULT_SETTINGS,
  type Settings,
} from "../../schemas/settings.schema.js";
import type { SettingsRepository } from "../SettingsRepository.js";

export class JsonSettingsRepository implements SettingsRepository {
  constructor(private readonly filepath: string = "data/settings.json") {}

  async get(): Promise<Settings> {
    try {
      const data = await readFile(this.filepath, "utf-8");
      if (data.trim().length === 0) return DEFAULT_SETTINGS;
      return JSON.parse(data) as Settings;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT")
        return DEFAULT_SETTINGS;
      throw error;
    }
  }

  async update(changes: Partial<Settings>): Promise<Settings> {
    const current = await this.get();
    const updated = { ...current, ...changes };
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(updated, null, 2), "utf-8");
    return updated;
  }
}
