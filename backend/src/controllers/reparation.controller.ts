import type { FastifyReply, FastifyRequest } from "fastify";
import {
  InsufficientStockError,
  NotFoundError,
  ValidationError,
} from "../errors/domaine.error.js";
import {
  depotInputSchema,
  devisInputSchema,
  diagnosticInputSchema,
  type DepotInput,
  type DevisInput,
} from "../schemas/reparation.schema.js";
import type { ReparationService } from "../services/reparation.service.js";

function handleError(
  error: unknown,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof NotFoundError)
    return reply.status(404).send({ message: error.message });
  if (error instanceof ValidationError)
    return reply.status(400).send({ message: error.message });
  if (error instanceof InsufficientStockError)
    return reply.status(409).send({ message: error.message });
  request.log.error(error);
  return reply.status(500).send({ message: "Internal server error" });
}

export class ReparationController {
  constructor(private readonly reparationService: ReparationService) {}

  async depot(
    request: FastifyRequest<{ Body: DepotInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = depotInputSchema.parse(request.body);
      const user = request.user as { id: string };
      const rep = await this.reparationService.depot(user.id, input);
      return reply.status(201).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async setDiagnostic(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { diagnostic: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { diagnostic } = diagnosticInputSchema.parse(request.body);
      const user = request.user as { id: string };
      const rep = await this.reparationService.setDiagnostic(
        request.params.id,
        user.id,
        diagnostic,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async sendDevis(
    request: FastifyRequest<{ Params: { id: string }; Body: DevisInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = devisInputSchema.parse(request.body);
      const user = request.user as { id: string };
      const rep = await this.reparationService.sendDevis(
        request.params.id,
        user.id,
        input,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async acceptDevis(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const user = request.user as { id: string };
      const rep = await this.reparationService.acceptDevis(
        request.params.id,
        user.id,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async refuseDevis(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const user = request.user as { id: string };
      const rep = await this.reparationService.refuseDevis(
        request.params.id,
        user.id,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async startRepair(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const user = request.user as { id: string };
      const rep = await this.reparationService.startRepair(
        request.params.id,
        user.id,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async markReady(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const user = request.user as { id: string };
      const rep = await this.reparationService.markReady(
        request.params.id,
        user.id,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async restituer(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const user = request.user as { id: string };
      const rep = await this.reparationService.restituer(
        request.params.id,
        user.id,
      );
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async listMine(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user as { id: string };
    const items = await this.reparationService.listMine(user.id);
    return reply.status(200).send(items);
  }

  async getById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const rep = await this.reparationService.getById(request.params.id);
      return reply.status(200).send(rep);
    } catch (error) {
      return handleError(error, request, reply);
    }
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const items = await this.reparationService.listAll();
    return reply.status(200).send(items);
  }
}
