import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { NotFoundError } from "../../errors/domaine.error.js";
import type { RendezVousRecord } from "../../schemas/rendezvous.schema.js";
import type { RendezVousRepository } from "../RendezVousRepository.js";

export class JsonRendezVousRepository implements RendezVousRepository {
  constructor(private readonly filepath: string = "data/rendezvous.json") {}

  private async readAll(): Promise<RendezVousRecord[]> {
    try {
      const data = await readFile(this.filepath, "utf-8");
      if (data.trim().length === 0) return [];
      return JSON.parse(data) as RendezVousRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  private async writeAll(items: RendezVousRecord[]): Promise<void> {
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(items, null, 2), "utf-8");
  }

  async findAll(): Promise<RendezVousRecord[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<RendezVousRecord | undefined> {
    const items = await this.readAll();
    return items.find((r) => r.id === id);
  }

  async findByDate(date: string): Promise<RendezVousRecord[]> {
    const items = await this.readAll();
    return items.filter((r) => r.date === date && r.status === "a_venir");
  }

  async findByClient(clientId: string): Promise<RendezVousRecord[]> {
    const items = await this.readAll();
    return items.filter((r) => r.clientId === clientId);
  }

  async create(data: Omit<RendezVousRecord, "id">): Promise<RendezVousRecord> {
    const items = await this.readAll();
    const newItem: RendezVousRecord = { id: randomUUID(), ...data };
    items.push(newItem);
    await this.writeAll(items);
    return newItem;
  }

  async update(
    id: string,
    changes: Partial<Omit<RendezVousRecord, "id">>,
  ): Promise<RendezVousRecord> {
    const items = await this.readAll();
    const index = items.findIndex((r) => r.id === id);
    const existing = items[index];
    if (!existing) throw new NotFoundError("Rendez-vous introuvable");
    const updated: RendezVousRecord = { ...existing, ...changes };
    items[index] = updated;
    await this.writeAll(items);
    return updated;
  }
}
