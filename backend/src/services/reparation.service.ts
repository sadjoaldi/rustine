import {
  assertTransition,
  type ReparationStatus,
} from "../entities/Reparation.js";
import { NotFoundError, ValidationError } from "../errors/domaine.error.js";
import type { PieceRepository } from "../repositories/PieceRepository.js";
import type { RendezVousRepository } from "../repositories/RendezVousRepository.js";
import type { ReparationRepository } from "../repositories/ReparationRepository.js";
import type { UserRepository } from "../repositories/UserRepository.js";
import type {
  DepotInput,
  DevisInput,
  Quote,
  ReparationRecord,
} from "../schemas/reparation.schema.js";
import type { NotificationService } from "./notification.service.js";
import type { PieceService } from "./piece.service.js";

const QUOTE_VALIDITY_DAYS = 7;

export class ReparationService {
  constructor(
    private readonly reparationRepository: ReparationRepository,
    private readonly rendezVousRepository: RendezVousRepository,
    private readonly pieceRepository: PieceRepository,
    private readonly pieceService: PieceService,
    private readonly userRepository: UserRepository,
    private readonly notificationService: NotificationService,
  ) {}

  private async addHistory(
    rep: ReparationRecord,
    status: ReparationStatus,
    byUserId: string,
  ) {
    return this.reparationRepository.update(rep.id, {
      status,
      statusHistory: [
        ...rep.statusHistory,
        { status, at: new Date().toISOString(), byUserId },
      ],
    });
  }

  // US25 : dépôt du vélo
  async depot(
    mecanicienId: string,
    input: DepotInput,
  ): Promise<ReparationRecord> {
    const rdv = await this.rendezVousRepository.findById(input.rendezVousId);
    if (!rdv) throw new NotFoundError("Rendez-vous introuvable");

    return this.reparationRepository.create({
      rendezVousId: input.rendezVousId,
      clientId: rdv.clientId,
      mecanicienId,
      status: "depose",
      bikeStateAtArrival: input.bikeStateAtArrival,
      diagnostic: null,
      quote: null,
      statusHistory: [
        {
          status: "depose",
          at: new Date().toISOString(),
          byUserId: mecanicienId,
        },
      ],
    });
  }

  // US26 : diagnostic
  async setDiagnostic(
    id: string,
    mecanicienId: string,
    diagnostic: string,
  ): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    assertTransition(rep.status, "diagnostic");
    await this.reparationRepository.update(id, { diagnostic });
    return this.addHistory({ ...rep, diagnostic }, "diagnostic", mecanicienId);
  }

  // US27 : établir et envoyer le devis
  async sendDevis(
    id: string,
    mecanicienId: string,
    input: DevisInput,
  ): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    assertTransition(rep.status, "devis_envoye");

    const lines = [];
    for (const line of input.lines) {
      const piece = await this.pieceRepository.findById(line.pieceId);
      if (!piece || !piece.active) {
        throw new ValidationError(`Pièce ${line.pieceId} indisponible`);
      }
      lines.push({
        pieceId: piece.id,
        name: piece.name,
        quantity: line.quantity,
        unitPrice: piece.price,
      });
    }

    const partsTotal = lines.reduce(
      (sum, l) => sum + l.quantity * l.unitPrice,
      0,
    );
    const total = input.laborPrice + partsTotal;
    const now = new Date();
    const expires = new Date(now.getTime() + QUOTE_VALIDITY_DAYS * 86400000);

    const quote: Quote = {
      laborPrice: input.laborPrice,
      lines,
      total,
      sentAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    await this.reparationRepository.update(id, { quote });

    const client = await this.userRepository.findById(rep.clientId);
    if (client) {
      await this.notificationService.notifyDevisReady(client.email, id);
    }

    return this.addHistory({ ...rep, quote }, "devis_envoye", mecanicienId);
  }

  // US28 : le client accepte
  async acceptDevis(id: string, clientId: string): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    if (rep.clientId !== clientId) throw new ValidationError("Accès refusé");
    assertTransition(rep.status, "devis_accepte");
    if (!rep.quote || new Date(rep.quote.expiresAt) < new Date()) {
      throw new ValidationError("Devis expiré");
    }
    return this.addHistory(rep, "devis_accepte", clientId);
  }

  // US28 : le client refuse
  async refuseDevis(id: string, clientId: string): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    if (rep.clientId !== clientId) throw new ValidationError("Accès refusé");
    assertTransition(rep.status, "devis_refuse");
    const afterRefuse = await this.addHistory(rep, "devis_refuse", clientId);

    const client = await this.userRepository.findById(rep.clientId);
    if (client) {
      await this.notificationService.notifyBikeReady(client.email, id);
    }

    return this.addHistory(afterRefuse, "restituee", clientId);
  }

  // US29 : passage à "En réparation"
  async startRepair(
    id: string,
    mecanicienId: string,
  ): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    assertTransition(rep.status, "en_reparation");
    return this.addHistory(rep, "en_reparation", mecanicienId);
  }

  // US29 + US13 : passage à "Prête" => décrémente le stock
  async markReady(id: string, mecanicienId: string): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    assertTransition(rep.status, "prete");

    if (rep.quote) {
      for (const line of rep.quote.lines) {
        await this.pieceService.consume(line.pieceId, line.quantity);
      }
    }

    const client = await this.userRepository.findById(rep.clientId);
    if (client) {
      await this.notificationService.notifyBikeReady(client.email, id);
    }

    return this.addHistory(rep, "prete", mecanicienId);
  }

  // US31 : restitution
  async restituer(id: string, mecanicienId: string): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    assertTransition(rep.status, "restituee");
    return this.addHistory(rep, "restituee", mecanicienId);
  }

  // US30
  async listMine(clientId: string): Promise<ReparationRecord[]> {
    return this.reparationRepository.findByClient(clientId);
  }

  async getById(id: string): Promise<ReparationRecord> {
    const rep = await this.reparationRepository.findById(id);
    if (!rep) throw new NotFoundError("Réparation introuvable");
    return rep;
  }

  async listAll(): Promise<ReparationRecord[]> {
    return this.reparationRepository.findAll();
  }
}
