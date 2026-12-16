import { api } from "./http";

export type RendezVous = {
  id: string;
  clientId: string;
  prestationId: string;
  posteId: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  bikeDescription: string;
  status: "a_venir" | "annule";
};

export type BookingPayload = {
  prestationId: string;
  date: string;
  startTime: string;
  bikeDescription: string;
};

export function getSlots(date: string, prestationId: string) {
  return api.get<string[]>(
    `/rendezvous/slots?date=${encodeURIComponent(date)}&prestationId=${encodeURIComponent(prestationId)}`,
  );
}

export function book(payload: BookingPayload) {
  return api.post<RendezVous>("/rendezvous", payload);
}

export function getMine() {
  return api.get<RendezVous[]>("/rendezvous/me");
}

export function getDay(date: string) {
  return api.get<RendezVous[]>(
    `/rendezvous/day?date=${encodeURIComponent(date)}`,
  );
}
