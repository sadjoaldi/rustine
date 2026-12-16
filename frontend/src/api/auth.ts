import { api } from "./http";

export type RegisterPayload = {
  email: string;
  name: string;
  phone: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  password: string;
  role: "client" | "mecanicien" | "responsable";
  active: boolean;
};

export type AuthResponse = {
  user: AuthUser;
  token: string;
};

export function register(payload: RegisterPayload) {
  return api.post<AuthUser>("/users/register", payload);
}

export function login(payload: LoginPayload) {
  return api.post<AuthResponse>("/users/login", payload);
}
