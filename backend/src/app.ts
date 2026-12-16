import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import "dotenv/config";
import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { UserController } from "./controllers/user.controller.js";
import { JsonUserRepository } from "./repositories/json/JsonUserRepository.js";
import { UserRouter } from "./routes/user.router.js";
import { UserService } from "./services/user.service.js";

import { PrestationController } from "./controllers/prestation.controller.js";
import { JsonPrestationRepository } from "./repositories/json/JsonPrestationRepository.js";
import { PrestationRouter } from "./routes/prestation.router.js";
import { PrestationService } from "./services/prestation.service.js";

// ...
const prestationRepository = new JsonPrestationRepository();
const prestationService = new PrestationService(prestationRepository);
const prestationController = new PrestationController(prestationService);
const prestationRouter = new PrestationRouter(prestationController);

const app = fastify({ logger: true });
const userRepository = new JsonUserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);
const userRouter = new UserRouter(userController);

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(cors, { origin: true });
await app.register(jwt, { secret: process.env.JWT_SECRET! });

prestationRouter.register(app);
userRouter.register(app);

export type ErrorBody = {
  error: string;
  message: string;
  details?: { path: string; message: string }[];
};

export default app;
