import type { RendezVousRecord } from "../schemas/rendezvous.schema.js";

export interface RendezVousRepository {
  findAll(): Promise<RendezVousRecord[]>;
  findById(id: string): Promise<RendezVousRecord | undefined>;
  findByDate(date: string): Promise<RendezVousRecord[]>;
  findByClient(clientId: string): Promise<RendezVousRecord[]>;
  create(data: Omit<RendezVousRecord, "id">): Promise<RendezVousRecord>;
  update(
    id: string,
    changes: Partial<Omit<RendezVousRecord, "id">>,
  ): Promise<RendezVousRecord>;
}
