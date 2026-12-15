import type { FastifyReply, FastifyRequest } from "fastify";
import { ConflictError, ValidationError } from "../errors/domaine.error.js";
import type { UserInput } from "../schemas/user.schema.js";
import type { UserService } from "../services/user.service.js";

export class UserController {
  constructor(private readonly userService: UserService) {}

  async register(
    request: FastifyRequest<{ Body: UserInput }>,
    reply: FastifyReply,
  ) {
    try {
      const user = await this.userService.register(request.body);

      const { password, ...userWithoutPassword } = user;
      return reply.status(201).send(userWithoutPassword);
    } catch (error) {
      if (error instanceof ConflictError) {
        return reply.status(409).send({ message: error.message });
      } else if (error instanceof ValidationError) {
        return reply.status(400).send({ message: error.message });
      } else {
        request.log.error(error);
        return reply.status(500).send({ message: "Internal server error" });
      }
    }
  }
}
