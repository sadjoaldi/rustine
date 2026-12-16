import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import "dotenv/config";
import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { PieceController } from "./controllers/piece.controller.js";
import { PrestationController } from "./controllers/prestation.controller.js";
import { RendezVousController } from "./controllers/rendezvous.controller.js";
import { ReparationController } from "./controllers/reparation.controller.js";
import { SettingsController } from "./controllers/settings.controller.js";
import { UserController } from "./controllers/user.controller.js";
import { JsonPieceRepository } from "./repositories/json/JsonPieceRepository.js";
import { JsonPrestationRepository } from "./repositories/json/JsonPrestationRepository.js";
import { JsonRendezVousRepository } from "./repositories/json/JsonRendezVousRepository.js";
import { JsonReparationRepository } from "./repositories/json/JsonReparationRepository.js";
import { JsonSettingsRepository } from "./repositories/json/JsonSettingsRepository.js";
import { JsonUserRepository } from "./repositories/json/JsonUserRepository.js";
import { PieceRouter } from "./routes/piece.router.js";
import { PrestationRouter } from "./routes/prestation.router.js";
import { RendezVousRouter } from "./routes/rendezvous.router.js";
import { ReparationRouter } from "./routes/reparation.router.js";
import { SettingsRouter } from "./routes/settings.router.js";
import { UserRouter } from "./routes/user.router.js";
import { NotificationService } from "./services/notification.service.js";
import { PieceService } from "./services/piece.service.js";
import { PrestationService } from "./services/prestation.service.js";
import { RendezVousService } from "./services/rendezvous.service.js";
import { ReparationService } from "./services/reparation.service.js";
import { UserService } from "./services/user.service.js";

const app = fastify({ logger: true });

const userRepository = new JsonUserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);
const userRouter = new UserRouter(userController);
// ...
const prestationRepository = new JsonPrestationRepository();
const prestationService = new PrestationService(prestationRepository);
const prestationController = new PrestationController(prestationService);
const prestationRouter = new PrestationRouter(prestationController);

// ...
const pieceRepository = new JsonPieceRepository();
const pieceService = new PieceService(pieceRepository);
const pieceController = new PieceController(pieceService);
const pieceRouter = new PieceRouter(pieceController);

// ...
const settingsRepository = new JsonSettingsRepository();
const rendezVousRepository = new JsonRendezVousRepository();
const rendezVousService = new RendezVousService(
  rendezVousRepository,
  prestationRepository,
  settingsRepository,
);
const rendezVousController = new RendezVousController(rendezVousService);
const rendezVousRouter = new RendezVousRouter(rendezVousController);

const settingsController = new SettingsController(settingsRepository);
const settingsRouter = new SettingsRouter(settingsController);

const notificationService = new NotificationService();

const reparationRepository = new JsonReparationRepository();
const reparationService = new ReparationService(
  reparationRepository,
  rendezVousRepository,
  pieceRepository,
  pieceService,
  userRepository,
  notificationService,
);
const reparationController = new ReparationController(reparationService);
const reparationRouter = new ReparationRouter(reparationController);

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
});
await app.register(jwt, { secret: process.env.JWT_SECRET! });

reparationRouter.register(app);
settingsRouter.register(app);
rendezVousRouter.register(app);
pieceRouter.register(app);
prestationRouter.register(app);
userRouter.register(app);

export type ErrorBody = {
  error: string;
  message: string;
  details?: { path: string; message: string }[];
};

export default app;
