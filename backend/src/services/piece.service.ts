import {
  ConflictError,
  InsufficientStockError,
} from "../errors/domaine.error.js";
import type { PieceRepository } from "../repositories/PieceRepository.js";
import type { PieceInput, PieceRecord } from "../schemas/piece.schema.js";

export class PieceService {
  constructor(private readonly pieceRepository: PieceRepository) {}

  async getAll(): Promise<PieceRecord[]> {
    return this.pieceRepository.findAll();
  }

  async create(input: PieceInput): Promise<PieceRecord> {
    if (await this.pieceRepository.findByReference(input.reference)) {
      throw new ConflictError("Cette référence existe déjà");
    }
    return this.pieceRepository.create({ ...input, active: true });
  }

  async update(
    id: string,
    changes: Partial<Omit<PieceRecord, "id">>,
  ): Promise<PieceRecord> {
    return this.pieceRepository.update(id, changes);
  }

  // US12 : réception de pièces
  async receive(id: string, receivedQuantity: number): Promise<PieceRecord> {
    const piece = await this.pieceRepository.findById(id);
    if (!piece) throw new ConflictError("Pièce introuvable");
    return this.pieceRepository.update(id, {
      quantity: piece.quantity + receivedQuantity,
    });
  }

  // US13 : décrémenter au passage à "Prête" — appelé par le service Réparation
  async consume(id: string, amount: number): Promise<PieceRecord> {
    const piece = await this.pieceRepository.findById(id);
    if (!piece) throw new ConflictError("Pièce introuvable");
    if (piece.quantity < amount) {
      throw new InsufficientStockError(
        `Stock insuffisant pour ${piece.name} (disponible: ${piece.quantity}, demandé: ${amount})`,
      );
    }
    return this.pieceRepository.update(id, {
      quantity: piece.quantity - amount,
    });
  }
}
