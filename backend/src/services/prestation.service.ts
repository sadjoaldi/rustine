import type { PrestationRepository } from "../repositories/PrestationRepository.js";
import type {
  PrestationInput,
  PrestationRecord,
} from "../schemas/prestation-schema.js";

export class PrestationService {
  constructor(private readonly prestationRepository: PrestationRepository) {}

  async getCatalogue(): Promise<PrestationRecord[]> {
    const all = await this.prestationRepository.findAll();
    return all.filter((p) => p.active);
  }

  async getAllForAdmin(): Promise<PrestationRecord[]> {
    return this.prestationRepository.findAll();
  }

  async create(input: PrestationInput): Promise<PrestationRecord> {
    return this.prestationRepository.create({
      ...input,
      active: true,
    });
  }

  async update(
    id: string,
    changes: Partial<Omit<PrestationRecord, "id">>,
  ): Promise<PrestationRecord> {
    return this.prestationRepository.update(id, changes);
  }

  async deactivate(id: string): Promise<PrestationRecord> {
    return this.prestationRepository.update(id, { active: false });
  }
}
