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
  <nav
    class="flex items-center justify-between px-4 py-3 border-b mb-4 flex-wrap gap-2"
  >
    <router-link to="/" class="font-bold text-gray-900">Rustine</router-link>

    <div class="flex items-center gap-3 flex-wrap">
      <router-link to="/catalogue" class="text-sm text-gray-900">Catalogue</router-link>

      <template v-if="auth.user">
        <router-link
          v-if="auth.user.role === 'client'"
          to="/mes-rendezvous"
          class="text-sm text-gray-900"
        >
          Mes rendez-vous
        </router-link>
        <router-link
          v-if="auth.user.role === 'client'"
          to="/mes-reparations"
          class="text-sm text-gray-900"
        >
          Mes réparations
        </router-link>
        <router-link
          v-if="
            auth.user.role === 'mecanicien' || auth.user.role === 'responsable'
          "
          to="/mecanicien"
          class="text-sm text-gray-900"
        >
          Espace mécanicien
        </router-link>
        <span class="text-sm text-gray-600">Bonjour {{ auth.user.name }}</span>
        <button
          @click="onLogout"
          class="border rounded px-3 py-1 text-sm text-gray-900"
        >
          Déconnexion
        </button>
      </template>

      <template v-else>
        <router-link to="/login" class="text-sm text-gray-900">Connexion</router-link>
        <router-link to="/register" class="text-sm text-gray-900">Inscription</router-link>
      </template>
    </div>
  </nav>
</template>
