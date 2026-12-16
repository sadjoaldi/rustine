import type { FastifyInstance } from "fastify";
import type { SettingsController } from "../controllers/settings.controller.js";
import { authenticate, requiredRole } from "../middlewares/auth.middleware.js";

export class SettingsRouter {
  constructor(private readonly settingsController: SettingsController) {}

  register(app: FastifyInstance): void {
    app.get(
      "/settings",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) => this.settingsController.get(request, reply),
    );

    app.put(
      "/settings",
      { preHandler: [authenticate, requiredRole("responsable")] },
      (request, reply) => this.settingsController.update(request as any, reply),
    );
  }
}
