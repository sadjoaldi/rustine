import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { NotFoundError } from "../../errors/domaine.error.js";
import type { ReparationRecord } from "../../schemas/reparation.schema.js";
import type { ReparationRepository } from "../ReparationRepository.js";

export class JsonReparationRepository implements ReparationRepository {
  constructor(private readonly filepath: string = "data/reparations.json") {}

  private async readAll(): Promise<ReparationRecord[]> {
    try {
      const data = await readFile(this.filepath, "utf-8");
      if (data.trim().length === 0) return [];
      return JSON.parse(data) as ReparationRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  private async writeAll(items: ReparationRecord[]): Promise<void> {
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(items, null, 2), "utf-8");
  }

  async findAll(): Promise<ReparationRecord[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<ReparationRecord | undefined> {
    const items = await this.readAll();
    return items.find((r) => r.id === id);
  }

  async findByClient(clientId: string): Promise<ReparationRecord[]> {
    const items = await this.readAll();
    return items.filter((r) => r.clientId === clientId);
  }

  async create(data: Omit<ReparationRecord, "id">): Promise<ReparationRecord> {
    const items = await this.readAll();
    const newItem: ReparationRecord = { id: randomUUID(), ...data };
    items.push(newItem);
    await this.writeAll(items);
    return newItem;
  }

  async update(
    id: string,
    changes: Partial<Omit<ReparationRecord, "id">>,
  ): Promise<ReparationRecord> {
    const items = await this.readAll();
    const index = items.findIndex((r) => r.id === id);
    const existing = items[index];
    if (!existing) throw new NotFoundError("Réparation introuvable");
    const updated: ReparationRecord = { ...existing, ...changes };
    items[index] = updated;
    await this.writeAll(items);
    return updated;
  }
}
