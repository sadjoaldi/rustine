import { ValidationError } from "../errors/domaine.error.js";

export type RendezVousStatus = "a_venir" | "annule";

export class RendezVous {
  constructor(
    public readonly id: string,
    public readonly clientId: string,
    public readonly prestationId: string,
    public readonly posteId: number,
    public readonly date: string, // "2026-12-20"
    public readonly startTime: string, // "10:00"
    public readonly durationMinutes: number,
    public readonly bikeDescription: string,
    public readonly status: RendezVousStatus,
  ) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ValidationError("Date invalide");
    }
    if (!/^\d{2}:\d{2}$/.test(startTime)) {
      throw new ValidationError("Heure invalide");
    }
  }

  get startDateTime(): Date {
    return new Date(`${this.date}T${this.startTime}:00`);
  }

  get endDateTime(): Date {
    return new Date(
      this.startDateTime.getTime() + this.durationMinutes * 60000,
    );
  }

  overlaps(start: Date, end: Date): boolean {
    return this.startDateTime < end && this.endDateTime > start;
  }
}
