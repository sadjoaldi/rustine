import type { FastifyReply, FastifyRequest } from "fastify";
import type { Role } from "../entities/User.js";

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await request.jwtVerify();
  } catch (err) {
    request.log.warn({ err }, "Échec de la vérification du JWT");
    return reply.status(401).send({ message: "Non authentifié" });
  }
}

export function requiredRole(...roles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as { id: string; role: Role };

    if (!roles.includes(user.role)) {
      return reply.status(403).send({ message: "Accès refusé" });
    }
  };
}
