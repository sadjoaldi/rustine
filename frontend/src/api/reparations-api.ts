import { api } from "./http";

export type QuoteLine = {
  pieceId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type Quote = {
  laborPrice: number;
  lines: QuoteLine[];
  total: number;
  sentAt: string;
  expiresAt: string;
};

export type ReparationStatus =
  | "depose"
  | "diagnostic"
  | "devis_envoye"
  | "devis_accepte"
  | "devis_refuse"
  | "en_reparation"
  | "prete"
  | "restituee";

export type Reparation = {
  id: string;
  rendezVousId: string;
  clientId: string;
  mecanicienId: string;
  status: ReparationStatus;
  bikeStateAtArrival: string;
  diagnostic: string | null;
  quote: Quote | null;
  statusHistory: { status: ReparationStatus; at: string; byUserId: string }[];
};

export const STATUS_LABELS: Record<ReparationStatus, string> = {
  depose: "Déposé",
  diagnostic: "Diagnostic en cours",
  devis_envoye: "Devis envoyé",
  devis_accepte: "Devis accepté",
  devis_refuse: "Devis refusé",
  en_reparation: "En réparation",
  prete: "Prête",
  restituee: "Restituée",
};

export function getMine() {
  return api.get<Reparation[]>("/reparations/me");
}

export function getAll() {
  return api.get<Reparation[]>("/reparations");
}

export function accept(id: string) {
  return api.post<Reparation>(`/reparations/${id}/accepter`, {});
}

export function refuse(id: string) {
  return api.post<Reparation>(`/reparations/${id}/refuser`, {});
}

export function depot(rendezVousId: string, bikeStateAtArrival: string) {
  return api.post<Reparation>("/reparations", {
    rendezVousId,
    bikeStateAtArrival,
  });
}

export function setDiagnostic(id: string, diagnostic: string) {
  return api.put<Reparation>(`/reparations/${id}/diagnostic`, { diagnostic });
}

export function sendDevis(
  id: string,
  laborPrice: number,
  lines: { pieceId: string; quantity: number }[],
) {
  return api.post<Reparation>(`/reparations/${id}/devis`, {
    laborPrice,
    lines,
  });
}

export function startRepair(id: string) {
  return api.put<Reparation>(`/reparations/${id}/demarrer`, {});
}

export function markReady(id: string) {
  return api.put<Reparation>(`/reparations/${id}/prete`, {});
}

export function restituer(id: string) {
  return api.put<Reparation>(`/reparations/${id}/restituer`, {});
}
