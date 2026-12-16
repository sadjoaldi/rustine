import type { FastifyInstance } from "fastify";
import type { PrestationController } from "../controllers/prestation.controller.js";
import { authenticate, requiredRole } from "../middlewares/auth.middleware.js";

export class PrestationRouter {
  constructor(private readonly prestationController: PrestationController) {}

  register(app: FastifyInstance): void {
    app.get("/prestations", (request, reply) =>
      this.prestationController.getCatalogue(request, reply),
    );

    app.get(
      "/prestations/admin",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) =>
        this.prestationController.getAllForAdmin(request, reply),
    );

    app.post(
      "/prestations",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) =>
        this.prestationController.create(request as any, reply),
    );

    app.put(
      "/prestations/:id",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) =>
        this.prestationController.update(request as any, reply),
    );

    app.delete(
      "/prestations/:id",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) =>
        this.prestationController.deactivate(request as any, reply),
    );
  }
}
