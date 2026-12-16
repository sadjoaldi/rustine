import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors/domaine.error.js";
import type { PrestationRepository } from "../repositories/PrestationRepository.js";
import type { RendezVousRepository } from "../repositories/RendezVousRepository.js";
import type { SettingsRepository } from "../repositories/SettingsRepository.js";
import type {
  BookingInput,
  RendezVousRecord,
} from "../schemas/rendezvous.schema.js";

const SLOT_STEP_MINUTES = 30;
const MIN_ADVANCE_HOURS = 24;

function toDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart;
}

function formatTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export class RendezVousService {
  constructor(
    private readonly rendezVousRepository: RendezVousRepository,
    private readonly prestationRepository: PrestationRepository,
    private readonly settingsRepository: SettingsRepository,
  ) {}

  private countOverlapping(
    existing: RendezVousRecord[],
    start: Date,
    end: Date,
  ): number {
    return existing.filter((r) =>
      overlaps(
        start,
        end,
        toDateTime(r.date, r.startTime),
        new Date(
          toDateTime(r.date, r.startTime).getTime() + r.durationMinutes * 60000,
        ),
      ),
    ).length;
  }

  // US18 : créneaux disponibles pour une date et une prestation
  async getAvailableSlots(date: string, prestationId: string) {
    const prestation = await this.prestationRepository.findById(prestationId);
    if (!prestation) throw new NotFoundError("Prestation introuvable");

    const settings = await this.settingsRepository.get();
    const existing = await this.rendezVousRepository.findByDate(date);

    const now = new Date();
    const minStart = new Date(now.getTime() + MIN_ADVANCE_HOURS * 3600000);

    const openMinutes = settings.openHour * 60;
    const closeMinutes = settings.closeHour * 60;
    const slots: string[] = [];

    for (
      let minutes = openMinutes;
      minutes + prestation.durationMinutes <= closeMinutes;
      minutes += SLOT_STEP_MINUTES
    ) {
      const time = formatTime(minutes);
      const start = toDateTime(date, time);
      const end = new Date(
        start.getTime() + prestation.durationMinutes * 60000,
      );

      if (start < minStart) continue; // passé ou < 24h

      const overlapCount = this.countOverlapping(existing, start, end);
      if (overlapCount < settings.activePostes) {
        slots.push(time);
      }
    }

    return slots;
  }

  // US19 : réservation
  async book(clientId: string, input: BookingInput): Promise<RendezVousRecord> {
    const prestation = await this.prestationRepository.findById(
      input.prestationId,
    );
    if (!prestation) throw new NotFoundError("Prestation introuvable");

    const settings = await this.settingsRepository.get();
    const start = toDateTime(input.date, input.startTime);
    const end = new Date(start.getTime() + prestation.durationMinutes * 60000);
    const now = new Date();
    const minStart = new Date(now.getTime() + MIN_ADVANCE_HOURS * 3600000);

    if (start < minStart) {
      throw new ValidationError("Réservation à moins de 24h impossible");
    }

    const existingOnDate = await this.rendezVousRepository.findByDate(
      input.date,
    );
    const overlapCount = this.countOverlapping(existingOnDate, start, end);
    if (overlapCount >= settings.activePostes) {
      throw new ConflictError(
        "Ce créneau vient d'être pris, choisis-en un autre",
      );
    }

    const upcoming = (
      await this.rendezVousRepository.findByClient(clientId)
    ).filter(
      (r) => r.status === "a_venir" && toDateTime(r.date, r.startTime) > now,
    );
    if (upcoming.length >= 2) {
      throw new ValidationError("Tu as déjà 2 rendez-vous à venir");
    }

    // poste libre : le premier numéro de 1 à activePostes non occupé sur ce créneau
    const overlappingOnDate = existingOnDate.filter((r) =>
      overlaps(
        start,
        end,
        toDateTime(r.date, r.startTime),
        new Date(
          toDateTime(r.date, r.startTime).getTime() + r.durationMinutes * 60000,
        ),
      ),
    );
    const usedPostes = new Set(overlappingOnDate.map((r) => r.posteId));
    let posteId = 1;
    while (usedPostes.has(posteId) && posteId <= settings.activePostes)
      posteId++;

    return this.rendezVousRepository.create({
      clientId,
      prestationId: input.prestationId,
      posteId,
      date: input.date,
      startTime: input.startTime,
      durationMinutes: prestation.durationMinutes,
      bikeDescription: input.bikeDescription,
      status: "a_venir",
    });
  }

  // US20 : mes rendez-vous
  async listMine(clientId: string): Promise<RendezVousRecord[]> {
    const items = await this.rendezVousRepository.findByClient(clientId);
    return items.sort(
      (a, b) =>
        toDateTime(a.date, a.startTime).getTime() -
        toDateTime(b.date, b.startTime).getTime(),
    );
  }

  // US22 : planning du jour (mécanicien)
  async listForDay(date: string): Promise<RendezVousRecord[]> {
    return this.rendezVousRepository.findByDate(date);
  }
}
