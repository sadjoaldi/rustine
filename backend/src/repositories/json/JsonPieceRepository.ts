import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { NotFoundError } from "../../errors/domaine.error.js";
import type { PieceRecord } from "../../schemas/piece.schema.js";
import type { PieceRepository } from "../PieceRepository.js";

export class JsonPieceRepository implements PieceRepository {
  constructor(private readonly filepath: string = "data/pieces.json") {}

  private async readAll(): Promise<PieceRecord[]> {
    try {
      const data = await readFile(this.filepath, "utf-8");
      if (data.trim().length === 0) return [];
      return JSON.parse(data) as PieceRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  private async writeAll(items: PieceRecord[]): Promise<void> {
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(items, null, 2), "utf-8");
  }

  async findAll(): Promise<PieceRecord[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<PieceRecord | undefined> {
    const items = await this.readAll();
    return items.find((p) => p.id === id);
  }

  async findByReference(reference: string): Promise<PieceRecord | undefined> {
    const items = await this.readAll();
    return items.find((p) => p.reference === reference);
  }

  async create(data: Omit<PieceRecord, "id">): Promise<PieceRecord> {
    const items = await this.readAll();
    const newItem: PieceRecord = { id: randomUUID(), ...data };
    items.push(newItem);
    await this.writeAll(items);
    return newItem;
  }

  async update(
    id: string,
    changes: Partial<Omit<PieceRecord, "id">>,
  ): Promise<PieceRecord> {
    const items = await this.readAll();
    const index = items.findIndex((p) => p.id === id);
    const existing = items[index];
    if (!existing) throw new NotFoundError("Pièce introuvable");
    const updated: PieceRecord = { ...existing, ...changes };
    items[index] = updated;
    await this.writeAll(items);
    return updated;
  }
}
