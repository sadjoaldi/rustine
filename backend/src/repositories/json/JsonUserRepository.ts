import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { NotFoundError } from "../../errors/domaine.error.js";
import type { UserRecord } from "../../schemas/user.schema.js";
import type { UserRepository } from "../UserRepository.js";

export class JsonUserRepository implements UserRepository {
  constructor(private readonly filepath: string = "data/users.json") {}

  private async readAll(): Promise<UserRecord[]> {
    try {
      const data = await readFile(this.filepath, "utf-8");

      if (data.trim().length === 0) {
        return [];
      }

      return JSON.parse(data) as UserRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }
      throw error;
    }
  }

  private async writeAll(users: UserRecord[]): Promise<void> {
    await mkdir(dirname(this.filepath), { recursive: true });
    await writeFile(this.filepath, JSON.stringify(users, null, 2), "utf-8");
  }

  async findByEmail(email: string): Promise<UserRecord | undefined> {
    const users = await this.readAll();
    return users.find((u) => u.email === email);
  }

  async findById(id: string): Promise<UserRecord | undefined> {
    const users = await this.readAll();
    return users.find((u) => u.id === id);
  }

  async findAll(): Promise<UserRecord[]> {
    return this.readAll();
  }

  async create(data: Omit<UserRecord, "id">): Promise<UserRecord> {
    const users = await this.readAll();
    const newUser: UserRecord = {
      id: randomUUID(),
      ...data,
    };
    users.push(newUser);
    await this.writeAll(users);
    return newUser;
  }

  async update(
    id: string,
    changes: Partial<Omit<UserRecord, "id">>,
  ): Promise<UserRecord> {
    const users = await this.readAll();
    const userIndex = users.findIndex((u) => u.id === id);
    const existingUser = users[userIndex];

    if (!existingUser) {
      throw new NotFoundError("User not found");
    }

    const updatedUser: UserRecord = {
      ...existingUser,
      ...changes,
    };
    users[userIndex] = updatedUser;

    await this.writeAll(users);
    return updatedUser;
  }
}
