import type { FastifyInstance } from "fastify";
import type { RendezVousController } from "../controllers/rendezvous.controller.js";
import { authenticate, requiredRole } from "../middlewares/auth.middleware.js";

export class RendezVousRouter {
  constructor(private readonly rendezVousController: RendezVousController) {}

  register(app: FastifyInstance): void {
    app.get(
      "/rendezvous/slots",
      { preHandler: [authenticate] },
      (request, reply) =>
        this.rendezVousController.getSlots(request as any, reply),
    );

    app.post(
      "/rendezvous",
      { preHandler: [authenticate, requiredRole("client")] },
      (request, reply) => this.rendezVousController.book(request as any, reply),
    );

    app.get(
      "/rendezvous/me",
      { preHandler: [authenticate, requiredRole("client")] },
      (request, reply) => this.rendezVousController.listMine(request, reply),
    );

    app.get(
      "/rendezvous/day",
      { preHandler: [authenticate, requiredRole("mecanicien", "responsable")] },
      (request, reply) =>
        this.rendezVousController.listForDay(request as any, reply),
    );
  }
}
