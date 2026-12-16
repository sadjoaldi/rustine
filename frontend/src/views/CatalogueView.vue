<script setup lang="ts">
import { getCatalogue, type Prestation } from "@/api/prestations-api";
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const prestations = ref<Prestation[]>([]);
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  try {
    prestations.value = await getCatalogue();
  } catch (e) {
    error.value = "Impossible de charger le catalogue";
  } finally {
    loading.value = false;
  }
});

function reserver(prestationId: string) {
  router.push({ path: "/reservation", query: { prestationId } });
}
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Catalogue des prestations</h1>
    <p v-if="loading" class="text-gray-900">Chargement...</p>
    <p v-if="error" class="text-red-600">{{ error }}</p>
    <div class="flex flex-col gap-3">
      <div
        v-for="p in prestations"
        :key="p.id"
        class="border rounded p-4 flex justify-between items-center"
      >
        <div>
          <h2 class="font-semibold text-gray-900">{{ p.name }}</h2>
          <p class="text-sm text-gray-600">{{ p.description }}</p>
          <p class="text-sm text-gray-900">{{ p.durationMinutes }} min · {{ p.price }} €</p>
        </div>
        <button
          @click="reserver(p.id)"
          class="bg-blue-600 text-white rounded px-3 py-2"
        >
          Réserver
        </button>
      </div>
    </div>
  </div>
</template>
