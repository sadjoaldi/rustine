import { ValidationError } from "../errors/domaine.error.js";

export type ReparationStatus =
  | "depose"
  | "diagnostic"
  | "devis_envoye"
  | "devis_accepte"
  | "devis_refuse"
  | "en_reparation"
  | "prete"
  | "restituee";

const TRANSITIONS: Record<ReparationStatus, ReparationStatus[]> = {
  depose: ["diagnostic"],
  diagnostic: ["devis_envoye"],
  devis_envoye: ["devis_accepte", "devis_refuse"],
  devis_accepte: ["en_reparation"],
  devis_refuse: ["restituee"],
  en_reparation: ["prete"],
  prete: ["restituee"],
  restituee: [],
};

export function canTransition(
  from: ReparationStatus,
  to: ReparationStatus,
): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(
  from: ReparationStatus,
  to: ReparationStatus,
): void {
  if (!canTransition(from, to)) {
    throw new ValidationError(`Transition ${from} -> ${to} non autorisée`);
  }
}
