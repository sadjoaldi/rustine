import cors from "@fastify/cors";
import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { UserController } from "./controllers/user.controller.js";
import { JsonUserRepository } from "./repositories/json/JsonUserRepository.js";
import { UserRouter } from "./routes/user.router.js";
import { UserService } from "./services/user.service.js";

const app = fastify({ logger: true });

const userRepository = new JsonUserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);
const userRouter = new UserRouter(userController);

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(cors, { origin: true });

userRouter.register(app);

export type ErrorBody = {
  error: string;
  message: string;
  details?: { path: string; message: string }[];
};

export default app;
