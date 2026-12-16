import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors/domaine.error.js";
import {
  bookingInputSchema,
  type BookingInput,
} from "../schemas/rendezvous.schema.js";
import type { RendezVousService } from "../services/rendezvous.service.js";

export class RendezVousController {
  constructor(private readonly rendezVousService: RendezVousService) {}

  async getSlots(
    request: FastifyRequest<{
      Querystring: { date: string; prestationId: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { date, prestationId } = request.query;
      const slots = await this.rendezVousService.getAvailableSlots(
        date,
        prestationId,
      );
      return reply.status(200).send(slots);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return reply.status(404).send({ message: error.message });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async book(
    request: FastifyRequest<{ Body: BookingInput }>,
    reply: FastifyReply,
  ) {
    try {
      const input = bookingInputSchema.parse(request.body);
      const user = request.user as { id: string };
      const created = await this.rendezVousService.book(user.id, input);
      return reply.status(201).send(created);
    } catch (error) {
      if (error instanceof ConflictError) {
        return reply.status(409).send({ message: error.message });
      }
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return reply.status(400).send({ message: error.message });
      }
      if (error instanceof ZodError) {
        return reply.status(400).send({
          message: error.issues.map((i) => i.message).join(", "),
        });
      }
      request.log.error(error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  }

  async listMine(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user as { id: string };
    const items = await this.rendezVousService.listMine(user.id);
    return reply.status(200).send(items);
  }

  async listForDay(
    request: FastifyRequest<{ Querystring: { date: string } }>,
    reply: FastifyReply,
  ) {
    const items = await this.rendezVousService.listForDay(request.query.date);
    return reply.status(200).send(items);
  }
}
