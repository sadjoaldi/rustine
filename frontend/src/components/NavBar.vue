<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

function onLogout() {
  auth.logout();
  router.push("/login");
}
</script>
<template>
  <nav class="flex items-center justify-between px-4 py-3 border-b mb-4">
    <router-link to="/" class="font-bold">Rustine</router-link>

    <div class="flex items-center gap-3">
      <template v-if="!auth.user">
        <router-link to="/login">Connexion</router-link>
        <router-link to="/register">Inscription</router-link>
      </template>

      <template v-else>
        <span>Bonjour {{ auth.user.name }}</span>
        <button @click="onLogout">Déconnexion</button>
      </template>
    </div>
  </nav>
</template>
