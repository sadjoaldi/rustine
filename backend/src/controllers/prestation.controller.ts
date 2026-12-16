import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { NotFoundError, ValidationError } from "../errors/domaine.error.js";
import {
  prestationInputSchema,
  type PrestationInput,
} from "../schemas/prestation-schema.js";
import type { PrestationService } from "../services/prestation.service.js";

export class PrestationController {
  constructor(private readonly prestationService: PrestationService) {}

  async getCatalogue(request: FastifyRequest, reply: FastifyReply) {
    const items = await this.prestationService.getCatalogue();
    return reply.status(200).send(items);
  }

  async getAllForAdmin(request: FastifyRequest, reply: FastifyReply) {
    const items = await this.prestationService.getAllForAdmin();
    return reply.status(200).send(items);
  }

  async create(
    request: FastifyRequest<{ Body: PrestationInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = prestationInputSchema.parse(request.body);
      const created = await this.prestationService.create(input);
      return reply.status(201).send(created);
    } catch (error) {
      if (error instanceof ZodError) {
        return reply.status(400).send({
          message: error.issues.map((i) => i.message).join(", "),
        });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async update(
    request: FastifyRequest<{
      Params: { id: string };
      Body: Partial<PrestationInput>;
    }>,
    reply: FastifyReply,
  ) {
    try {
      const updated = await this.prestationService.update(
        request.params.id,
        request.body,
      );
      return reply.status(200).send(updated);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ message: error.message });
      }
      if (error instanceof ValidationError) {
        return reply.status(400).send({ message: error.message });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async deactivate(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const updated = await this.prestationService.deactivate(
        request.params.id,
      );
      return reply.status(200).send(updated);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ message: error.message });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }
}
