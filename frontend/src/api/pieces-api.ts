import { api } from "./http";

export type Piece = {
  id: string;
  reference: string;
  name: string;
  price: number;
  quantity: number;
  alertThreshold: number;
  active: boolean;
  available: number;
};

export function getAll() {
  return api.get<Piece[]>("/pieces");
}
