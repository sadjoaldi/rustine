import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { ConflictError } from "../errors/domaine.error.js";
import { pieceInputSchema, type PieceInput } from "../schemas/piece.schema.js";
import type { PieceService } from "../services/piece.service.js";

export class PieceController {
  constructor(private readonly pieceService: PieceService) {}

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const items = await this.pieceService.getAll();
    // US11 : disponible = en stock - réservé (réservé = 0 hors MVP)
    const withAvailability = items.map((p) => ({
      ...p,
      available: p.quantity,
    }));
    return reply.status(200).send(withAvailability);
  }

  async create(
    request: FastifyRequest<{ Body: PieceInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = pieceInputSchema.parse(request.body);
      const created = await this.pieceService.create(input);
      return reply.status(201).send(created);
    } catch (error) {
      if (error instanceof ConflictError) {
        return reply.status(409).send({ message: error.message });
      }
      if (error instanceof ZodError) {
        return reply.status(400).send({
          message: error.issues.map((i) => i.message).join(", "),
        });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async receive(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { quantity: number };
    }>,
    reply: FastifyReply,
  ) {
    try {
      if (!request.body.quantity || request.body.quantity <= 0) {
        return reply.status(400).send({ message: "Quantité invalide" });
      }
      const updated = await this.pieceService.receive(
        request.params.id,
        request.body.quantity,
      );
      return reply.status(200).send(updated);
    } catch (error) {
      if (error instanceof ConflictError) {
        return reply.status(404).send({ message: error.message });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }
}
