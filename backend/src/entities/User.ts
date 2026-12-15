import bcrypt from "bcryptjs";
import { ValidationError } from "../errors/domaine.error.js";

export type Role = "client" | "mecanicien" | "responsable";

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly phone: string,
    private readonly passwordHash: string,
    public readonly role: Role,
    public readonly active: boolean,
  ) {
    if (!email.includes("@")) {
      throw new ValidationError("Email invalide");
    }

    if (name.trim().length === 0) {
      throw new ValidationError("Vous devez renseigner le nom");
    }

    if (!(["client", "mecanicien", "responsable"] as Role[]).includes(role)) {
      throw new ValidationError("Role invalide");
    }
  }

  async checkPassword(plain: string): Promise<boolean> {
    return await bcrypt.compare(plain, this.passwordHash);
  }

  toPublic() {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      phone: this.phone,
      role: this.role,
      active: this.active,
    };
  }
}
