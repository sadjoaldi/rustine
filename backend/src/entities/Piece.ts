import { ValidationError } from "../errors/domaine.error.js";

export class Piece {
  constructor(
    public readonly id: string,
    public readonly reference: string,
    public readonly name: string,
    public readonly price: number,
    public readonly quantity: number,
    public readonly alertThreshold: number,
    public readonly active: boolean,
  ) {
    if (reference.trim().length === 0) {
      throw new ValidationError("La référence est requise");
    }
    if (price < 0) {
      throw new ValidationError("Le prix doit être positif ou nul");
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new ValidationError(
        "La quantité doit être un entier positif ou nul",
      );
    }
    if (!Number.isInteger(alertThreshold) || alertThreshold < 0) {
      throw new ValidationError("Le seuil doit être un entier positif ou nul");
    }
  }

  get available(): number {
    return this.quantity; // pas de réservation au MVP (US14 hors MVP)
  }
}
