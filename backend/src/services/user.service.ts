import bcrypt from "bcryptjs";
import { User } from "../entities/User.js";
import { AuthenticationError, ConflictError } from "../errors/domaine.error.js";
import type { UserRepository } from "../repositories/UserRepository.js";
import type {
  LoginInput,
  UserInput,
  UserRecord,
} from "../schemas/user.schema.js";

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getUserByEmail(email: string) {
    return this.userRepository.findByEmail(email);
  }

  async getUserById(id: string) {
    return this.userRepository.findById(id);
  }

  async getAllUsers() {
    return this.userRepository.findAll();
  }

  async register(input: UserInput): Promise<UserRecord> {
    if (await this.userRepository.findByEmail(input.email)) {
      throw new ConflictError("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);
    const newUser = await this.userRepository.create({
      email: input.email,
      name: input.name,
      phone: input.phone,
      role: "client",
      active: true,
      password: hashedPassword,
    });
    return newUser;
  }

  async registerMecanicien(input: UserInput): Promise<UserRecord> {
    if (await this.userRepository.findByEmail(input.email)) {
      throw new ConflictError("Email already exists");
    }
    const hashedPassword = await bcrypt.hash(input.password, 10);
    return this.userRepository.create({
      email: input.email,
      name: input.name,
      phone: input.phone,
      role: "mecanicien",
      active: true,
      password: hashedPassword,
    });
  }

  async login(input: LoginInput): Promise<UserRecord> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new AuthenticationError("Identifiants invalides");
    }

    if (!user.active) {
      throw new AuthenticationError("Utilisateur inactif");
    }

    const userEntity = new User(
      user.id,
      user.email,
      user.name,
      user.phone,
      user.password,
      user.role,
      user.active,
    );
    const isPasswordValid = await userEntity.checkPassword(input.password);

    if (!isPasswordValid) {
      throw new AuthenticationError("Identifiants invalides");
    }

    return user;
  }

  async updateUser(id: string, changes: Partial<Omit<UserRecord, "id">>) {
    return this.userRepository.update(id, changes);
  }
}
