import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { ConflictError, ValidationError } from "../errors/domaine.error.js";
import { userInputSchema, type UserInput } from "../schemas/user.schema.js";
import type { UserService } from "../services/user.service.js";

export class UserController {
  constructor(private readonly userService: UserService) {}

  async register(
    request: FastifyRequest<{ Body: UserInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = userInputSchema.parse(request.body);
      const user = await this.userService.register(input);
      const { password, ...userWithoutPassword } = user;

      return reply.status(201).send(userWithoutPassword);
    } catch (error) {
      if (error instanceof ConflictError) {
        return reply.status(409).send({ message: error.message });
      } else if (error instanceof ValidationError) {
        return reply.status(400).send({ message: error.message });
      } else if (error instanceof ZodError) {
        return reply.status(400).send({
          message: error.issues.map((issue) => issue.message).join(", "),
        });
      } else {
        request.log.error(error);
        return reply.status(500).send({ message: "Internal server error" });
      }
    }
  }
}
