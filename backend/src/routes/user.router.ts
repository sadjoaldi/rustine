import type { FastifyInstance } from "fastify";
import type { UserController } from "../controllers/user.controller.js";

export class UserRouter {
  constructor(private userController: UserController) {}

  register(app: FastifyInstance): void {
    app.post("/users/register", (request, reply) => {
      this.userController.register(request as any, reply);
    });
  }
}
