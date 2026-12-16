import type { AuthUser } from "@/api/auth";
import { defineStore } from "pinia";
import { ref } from "vue";
import * as authApi from "../api/auth";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<AuthUser | null>(
    JSON.parse(localStorage.getItem("user") ?? "null"),
  );
  const token = ref<string | null>(localStorage.getItem("token"));

  async function register(payload: authApi.RegisterPayload) {
    user.value = await authApi.register(payload);
  }

  async function login(payload: authApi.LoginPayload) {
    const res = await authApi.login(payload);
    user.value = res.user;
    token.value = res.token;
    localStorage.setItem("user", JSON.stringify(res.user));
    localStorage.setItem("token", res.token);
  }

  async function logout() {
    user.value = null;
    token.value = null;
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  return { user, token, register, login, logout };
});
