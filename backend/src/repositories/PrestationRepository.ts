import type { PrestationRecord } from "../schemas/prestation-schema.js";

export interface PrestationRepository {
  findAll(): Promise<PrestationRecord[]>;
  findById(id: string): Promise<PrestationRecord | undefined>;
  create(data: Omit<PrestationRecord, "id">): Promise<PrestationRecord>;
  update(
    id: string,
    changes: Partial<Omit<PrestationRecord, "id">>,
  ): Promise<PrestationRecord>;
}
