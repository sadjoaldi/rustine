<script setup lang="ts">
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-2 text-gray-900">Rustine</h1>
    <p class="text-gray-600 mb-6">
      Atelier associatif de réparation de vélos : réservez un créneau, suivez
      votre réparation, tout en ligne.
    </p>

    <div v-if="!auth.user" class="flex gap-3">
      <router-link
        to="/register"
        class="bg-blue-600 text-white rounded px-4 py-2"
      >
        Créer un compte
      </router-link>
      <router-link to="/login" class="border rounded px-4 py-2 text-gray-900">
        Se connecter
      </router-link>
      <router-link
        to="/catalogue"
        class="border rounded px-4 py-2 text-gray-900"
      >
        Voir le catalogue
      </router-link>
    </div>

    <div v-else class="flex flex-wrap gap-3">
      <router-link
        to="/catalogue"
        class="border rounded px-4 py-2 text-gray-900"
      >
        Catalogue
      </router-link>
      <router-link
        v-if="auth.user.role === 'client'"
        to="/mes-rendezvous"
        class="border rounded px-4 py-2 text-gray-900"
      >
        Mes rendez-vous
      </router-link>
      <router-link
        v-if="auth.user.role === 'client'"
        to="/mes-reparations"
        class="border rounded px-4 py-2 text-gray-900"
      >
        Suivi de mes réparations
      </router-link>
    </div>
  </div>
</template>
