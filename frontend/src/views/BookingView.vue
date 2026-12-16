<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { book, getSlots } from "@/api/rendezvous-api";
import { ApiError } from "../api/http";

const route = useRoute();
const router = useRouter();

const prestationId = route.query.prestationId as string;
const date = ref("");
const slots = ref<string[]>([]);
const selectedSlot = ref("");
const bikeDescription = ref("");
const error = ref("");
const loading = ref(false);
const searched = ref(false);

async function onSearch() {
  error.value = "";
  selectedSlot.value = "";
  searched.value = false;
  if (!date.value) return;
  loading.value = true;
  try {
    slots.value = await getSlots(date.value, prestationId);
    searched.value = true;
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur inattendue";
  } finally {
    loading.value = false;
  }
}

async function onConfirm() {
  error.value = "";
  loading.value = true;
  try {
    await book({
      prestationId,
      date: date.value,
      startTime: selectedSlot.value,
      bikeDescription: bikeDescription.value,
    });
    router.push("/mes-rendezvous");
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur inattendue";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="max-w-md mx-auto p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Réserver un rendez-vous</h1>

    <label class="block mb-2 text-sm font-medium text-gray-900">Date souhaitée</label>
    <input
      v-model="date"
      type="date"
      class="border p-2 rounded w-full mb-2 text-gray-900"
    />
    <button
      @click="onSearch"
      :disabled="!date || loading"
      class="bg-gray-200 text-gray-900 rounded px-3 py-2 w-full mb-4"
    >
      Voir les créneaux
    </button>

    <p v-if="searched && slots.length === 0" class="text-gray-600 mb-4">
      Aucun créneau disponible ce jour-là.
    </p>

    <div v-if="slots.length > 0" class="flex flex-wrap gap-2 mb-4">
      <button
        v-for="slot in slots"
        :key="slot"
        @click="selectedSlot = slot"
        :class="[
          'border rounded px-3 py-1',
          selectedSlot === slot
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-900',
        ]"
      >
        {{ slot }}
      </button>
    </div>

    <div v-if="selectedSlot">
      <label class="block mb-2 text-sm font-medium text-gray-900">
        Décris ton vélo et le problème
      </label>
      <textarea
        v-model="bikeDescription"
        rows="3"
        class="border p-2 rounded w-full mb-3 text-gray-900"
        placeholder="VTT, frein avant qui frotte..."
      ></textarea>
      <p v-if="error" class="text-red-600 text-sm mb-2">{{ error }}</p>
      <button
        @click="onConfirm"
        :disabled="!bikeDescription || loading"
        class="bg-blue-600 text-white rounded p-2 w-full"
      >
        {{ loading ? "..." : "Confirmer le rendez-vous" }}
      </button>
    </div>
  </div>
</template>
