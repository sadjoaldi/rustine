import type { ReparationRecord } from "../schemas/reparation.schema.js";

export interface ReparationRepository {
  findAll(): Promise<ReparationRecord[]>;
  findById(id: string): Promise<ReparationRecord | undefined>;
  findByClient(clientId: string): Promise<ReparationRecord[]>;
  create(data: Omit<ReparationRecord, "id">): Promise<ReparationRecord>;
  update(
    id: string,
    changes: Partial<Omit<ReparationRecord, "id">>,
  ): Promise<ReparationRecord>;
}
