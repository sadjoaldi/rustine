import type { PieceRecord } from "../schemas/piece.schema.js";

export interface PieceRepository {
  findAll(): Promise<PieceRecord[]>;
  findById(id: string): Promise<PieceRecord | undefined>;
  findByReference(reference: string): Promise<PieceRecord | undefined>;
  create(data: Omit<PieceRecord, "id">): Promise<PieceRecord>;
  update(
    id: string,
    changes: Partial<Omit<PieceRecord, "id">>,
  ): Promise<PieceRecord>;
}
