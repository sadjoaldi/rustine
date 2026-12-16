import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { NotFoundError } from "../../errors/domaine.error.js";
import type { PrestationRecord } from "../../schemas/prestation-schema.js";
import type { PrestationRepository } from "../PrestationRepository.js";

export class JsonPrestationRepository implements PrestationRepository {
  constructor(private readonly filepath: string = "data/prestations.json") {}

  private async readAll(): Promise<PrestationRecord[]> {
    try {
      const data = await readFile(this.filepath, "utf-8");
      if (data.trim().length === 0) return [];
      return JSON.parse(data) as PrestationRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  private async writeAll(items: PrestationRecord[]): Promise<void> {
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(items, null, 2), "utf-8");
  }

  async findAll(): Promise<PrestationRecord[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<PrestationRecord | undefined> {
    const items = await this.readAll();
    return items.find((p) => p.id === id);
  }

  async create(data: Omit<PrestationRecord, "id">): Promise<PrestationRecord> {
    const items = await this.readAll();
    const newItem: PrestationRecord = { id: randomUUID(), ...data };
    items.push(newItem);
    await this.writeAll(items);
    return newItem;
  }

  async update(
    id: string,
    changes: Partial<Omit<PrestationRecord, "id">>,
  ): Promise<PrestationRecord> {
    const items = await this.readAll();
    const index = items.findIndex((p) => p.id === id);
    const existing = items[index];

    if (!existing) {
      throw new NotFoundError("Prestation introuvable");
    }

    const updated: PrestationRecord = { ...existing, ...changes };
    items[index] = updated;
    await this.writeAll(items);
    return updated;
  }
}
