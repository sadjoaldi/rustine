import type { FastifyInstance } from "fastify";
import type { ReparationController } from "../controllers/reparation.controller.js";
import { authenticate, requiredRole } from "../middlewares/auth.middleware.js";

export class ReparationRouter {
  constructor(private readonly reparationController: ReparationController) {}

  register(app: FastifyInstance): void {
    const mecanicien = {
      preHandler: [authenticate, requiredRole("mecanicien", "responsable")],
    };
    const client = { preHandler: [authenticate, requiredRole("client")] };
    const any = { preHandler: [authenticate] };

    app.post("/reparations", mecanicien, (r, rep) =>
      this.reparationController.depot(r as any, rep),
    );
    app.put("/reparations/:id/diagnostic", mecanicien, (r, rep) =>
      this.reparationController.setDiagnostic(r as any, rep),
    );
    app.post("/reparations/:id/devis", mecanicien, (r, rep) =>
      this.reparationController.sendDevis(r as any, rep),
    );
    app.post("/reparations/:id/accepter", client, (r, rep) =>
      this.reparationController.acceptDevis(r as any, rep),
    );
    app.post("/reparations/:id/refuser", client, (r, rep) =>
      this.reparationController.refuseDevis(r as any, rep),
    );
    app.put("/reparations/:id/demarrer", mecanicien, (r, rep) =>
      this.reparationController.startRepair(r as any, rep),
    );
    app.put("/reparations/:id/prete", mecanicien, (r, rep) =>
      this.reparationController.markReady(r as any, rep),
    );
    app.put("/reparations/:id/restituer", mecanicien, (r, rep) =>
      this.reparationController.restituer(r as any, rep),
    );
    app.get("/reparations/me", client, (r, rep) =>
      this.reparationController.listMine(r, rep),
    );
    app.get("/reparations/:id", any, (r, rep) =>
      this.reparationController.getById(r as any, rep),
    );
    app.get("/reparations", mecanicien, (r, rep) =>
      this.reparationController.getAll(r, rep),
    );
  }
}
