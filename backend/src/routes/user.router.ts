import type { FastifyInstance } from "fastify";
import type { UserController } from "../controllers/user.controller.js";

export class UserRouter {
  constructor(private userController: UserController) {}

  async register(app: FastifyInstance): Promise<void> {
    app.post("/users/register", (request, reply) => {
      return this.userController.register(request as any, reply);
    });

    app.post("/users/login", (request, reply) => {
      return this.userController.login(request as any, reply);
    });

    app.post("/users/logout", (request, reply) => {
      return this.userController.logout(request as any, reply);
    });

    // app.get(
    //   "/users",
    //   { preHandler: [authenticate, requireRole("responsable")] },
    //   (request, reply) => this.userController.getAll(request as any, reply),
    // );
  }
}
