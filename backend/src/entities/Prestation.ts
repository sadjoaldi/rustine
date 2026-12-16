import { ValidationError } from "../errors/domaine.error.js";

export class Prestation {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly durationMinutes: number,
    public readonly price: number,
    public readonly active: boolean,
  ) {
    if (name.trim().length === 0) {
      throw new ValidationError("Le nom est requis");
    }
    if (durationMinutes <= 0 || durationMinutes % 30 !== 0) {
      throw new ValidationError("La durée doit être un multiple de 30 minutes");
    }
    if (price < 0) {
      throw new ValidationError("Le prix doit être positif ou nul");
    }
  }
}
