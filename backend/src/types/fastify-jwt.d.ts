import "@fastify/jwt";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: {
      id: string;
      role: "client" | "mecanicien" | "responsable";
    };
    user: {
      id: string;
      role: "client" | "mecanicien" | "responsable";
    };
  }
}
