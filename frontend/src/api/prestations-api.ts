import { api } from "./http";

export type Prestation = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  active: boolean;
};

export function getCatalogue() {
  return api.get<Prestation[]>("/prestations");
}
