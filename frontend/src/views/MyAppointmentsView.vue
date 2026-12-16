<script setup lang="ts">
import { getMine, type RendezVous } from "@/api/rendezvous-api";
import { onMounted, ref } from "vue";

const rendezvous = ref<RendezVous[]>([]);
const loading = ref(true);

onMounted(async () => {
  try {
    rendezvous.value = await getMine();
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Mes rendez-vous</h1>
    <p v-if="loading" class="text-gray-900">Chargement...</p>
    <p v-if="!loading && rendezvous.length === 0" class="text-gray-600">
      Aucun rendez-vous pour le moment.
    </p>
    <div class="flex flex-col gap-3">
      <div v-for="r in rendezvous" :key="r.id" class="border rounded p-4">
        <p class="font-semibold text-gray-900">{{ r.date }} à {{ r.startTime }}</p>
        <p class="text-sm text-gray-600">{{ r.bikeDescription }}</p>
        <p class="text-sm text-gray-900">
          Statut :
          <span
            :class="r.status === 'a_venir' ? 'text-green-600' : 'text-gray-500'"
          >
            {{ r.status === "a_venir" ? "À venir" : "Annulé" }}
          </span>
        </p>
      </div>
    </div>
  </div>
</template>
