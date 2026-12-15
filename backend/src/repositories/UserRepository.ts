import type { UserRecord } from "../schemas/user.schema.js";

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | undefined>;
  findById(id: string): Promise<UserRecord | undefined>;
  create(data: Omit<UserRecord, "id">): Promise<UserRecord>;
  findAll(): Promise<UserRecord[]>;
  update(
    id: string,
    changes: Partial<Omit<UserRecord, "id">>,
  ): Promise<UserRecord>;
}
