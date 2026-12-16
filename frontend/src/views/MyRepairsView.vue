<script setup lang="ts">
import {
  accept,
  getMine,
  refuse,
  STATUS_LABELS,
  type Reparation,
} from "@/api/reparations-api";
import { onMounted, ref } from "vue";
import { ApiError } from "../api/http";

const reparations = ref<Reparation[]>([]);
const loading = ref(true);
const actionError = ref("");

async function reload() {
  reparations.value = await getMine();
}

onMounted(async () => {
  try {
    await reload();
  } finally {
    loading.value = false;
  }
});

async function onAccept(id: string) {
  actionError.value = "";
  try {
    await accept(id);
    await reload();
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : "Erreur inattendue";
  }
}

async function onRefuse(id: string) {
  actionError.value = "";
  try {
    await refuse(id);
    await reload();
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : "Erreur inattendue";
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Suivi de mes réparations</h1>
    <p v-if="loading" class="text-gray-900">Chargement...</p>
    <p v-if="!loading && reparations.length === 0" class="text-gray-600">
      Aucune réparation en cours.
    </p>
    <p v-if="actionError" class="text-red-600 text-sm mb-3">
      {{ actionError }}
    </p>

    <div class="flex flex-col gap-4">
      <div v-for="rep in reparations" :key="rep.id" class="border rounded p-4">
        <p class="font-semibold mb-1 text-gray-900">
          Statut : {{ STATUS_LABELS[rep.status] }}
        </p>
        <p class="text-sm text-gray-600 mb-2">
          Vélo : {{ rep.bikeStateAtArrival }}
        </p>
        <p v-if="rep.diagnostic" class="text-sm mb-2 text-gray-900">
          Diagnostic : {{ rep.diagnostic }}
        </p>

        <div v-if="rep.quote" class="border-t pt-2 mt-2">
          <p class="font-medium text-gray-900">Devis : {{ rep.quote.total }} €</p>
          <ul class="text-sm text-gray-600 list-disc pl-5">
            <li>Main d'œuvre : {{ rep.quote.laborPrice }} €</li>
            <li v-for="line in rep.quote.lines" :key="line.pieceId">
              {{ line.name }} x{{ line.quantity }} ({{ line.unitPrice }} € /
              unité)
            </li>
          </ul>

          <div v-if="rep.status === 'devis_envoye'" class="flex gap-2 mt-3">
            <button
              @click="onAccept(rep.id)"
              class="bg-green-600 text-white rounded px-3 py-2"
            >
              Accepter le devis
            </button>
            <button
              @click="onRefuse(rep.id)"
              class="bg-red-600 text-white rounded px-3 py-2"
            >
              Refuser
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
