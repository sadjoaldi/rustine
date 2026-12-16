import type { FastifyInstance } from "fastify";
import type { PieceController } from "../controllers/piece.controller.js";
import { authenticate, requiredRole } from "../middlewares/auth.middleware.js";

export class PieceRouter {
  constructor(private readonly pieceController: PieceController) {}

  register(app: FastifyInstance): void {
    app.get(
      "/pieces",
      { preHandler: [authenticate, requiredRole("mecanicien", "responsable")] },
      (request, reply) => this.pieceController.getAll(request, reply),
    );

    app.post(
      "/pieces",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) => this.pieceController.create(request as any, reply),
    );

    app.post(
      "/pieces/:id/receive",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) => this.pieceController.receive(request as any, reply),
    );
  }
}
