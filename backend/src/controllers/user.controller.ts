import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import {
  AuthenticationError,
  ConflictError,
  ValidationError,
} from "../errors/domaine.error.js";
import {
  loginInputSchema,
  userInputSchema,
  type LoginInput,
  type UserInput,
} from "../schemas/user.schema.js";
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

  async login(
    request: FastifyRequest<{ Body: LoginInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = loginInputSchema.parse(request.body);
      const user = await this.userService.login(input);
      const token = await reply.jwtSign({ id: user.id, role: user.role });
      const { password, ...userWithoutPassword } = user;

      return reply.status(200).send({ user: userWithoutPassword, token });
    } catch (error) {
      if (error instanceof AuthenticationError) {
        return reply.status(401).send({ message: error.message });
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

  async logout(request: FastifyRequest, reply: FastifyReply) {
    return reply.status(200).send({ message: "Logged out successfully" });
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const users = await this.userService.getAllUsers();
    const safe = users.map(({ password, ...u }) => u);
    return reply.status(200).send(safe);
  }

  async createMecanicien(
    request: FastifyRequest<{ Body: UserInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = userInputSchema.parse(request.body);
      const user = await this.userService.registerMecanicien(input);
      const { password, ...safe } = user;
      return reply.status(201).send(safe);
    } catch (error) {
      if (error instanceof ConflictError)
        return reply.status(409).send({ message: error.message });
      if (error instanceof ZodError)
        return reply
          .status(400)
          .send({ message: error.issues.map((i) => i.message).join(", ") });
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async toggleActive(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { active: boolean };
    }>,
    reply: FastifyReply,
  ) {
    const updated = await this.userService.updateUser(request.params.id, {
      active: request.body.active,
    });
    const { password, ...safe } = updated;
    return reply.status(200).send(safe);
  }
}
