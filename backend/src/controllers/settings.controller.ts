import type { FastifyReply, FastifyRequest } from "fastify";
import type { SettingsRepository } from "../repositories/SettingsRepository.js";
import { settingsSchema } from "../schemas/settings.schema.js";

export class SettingsController {
  constructor(private readonly settingsRepository: SettingsRepository) {}

  async get(request: FastifyRequest, reply: FastifyReply) {
    const settings = await this.settingsRepository.get();
    return reply.status(200).send(settings);
  }

  async update(
    request: FastifyRequest<{
      Body: Partial<{
        openHour: number;
        closeHour: number;
        activePostes: number;
      }>;
    }>,
    reply: FastifyReply,
  ) {
    try {
      const partial = settingsSchema.partial().parse(request.body);
      const updated = await this.settingsRepository.update(
        partial as Partial<{
          openHour: number;
          closeHour: number;
          activePostes: number;
        }>,
      );
      return reply.status(200).send(updated);
    } catch (error) {
      return reply.status(400).send({ message: "Paramètres invalides" });
    }
  }
}
