<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ApiError } from "../api/http";
import * as piecesApi from "../api/pieces-api";
import * as rendezvousApi from "../api/rendezvous-api";
import * as reparationsApi from "../api/reparations-api";

const today = new Date().toISOString().slice(0, 10);
const planningDate = ref(today);
const planning = ref<rendezvousApi.RendezVous[]>([]);
const reparations = ref<reparationsApi.Reparation[]>([]);
const pieces = ref<piecesApi.Piece[]>([]);
const error = ref("");

type Form = {
  bikeStateAtArrival: string;
  diagnostic: string;
  laborPrice: number;
  lines: { pieceId: string; quantity: number }[];
};

const forms = reactive<Record<string, Form>>({});

function getForm(key: string): Form {
  if (!forms[key]) {
    forms[key] = {
      bikeStateAtArrival: "",
      diagnostic: "",
      laborPrice: 0,
      lines: [],
    };
  }
  return forms[key];
}

async function loadPlanning() {
  planning.value = await rendezvousApi.getDay(planningDate.value);
}

async function loadReparations() {
  reparations.value = await reparationsApi.getAll();
}

onMounted(async () => {
  try {
    await loadPlanning();
    await loadReparations();
    pieces.value = await piecesApi.getAll();
  } catch (e) {
    error.value = "Erreur de chargement";
  }
});

async function onDepot(rdvId: string) {
  error.value = "";
  const form = getForm(rdvId);
  try {
    await reparationsApi.depot(rdvId, form.bikeStateAtArrival);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}

async function onDiagnostic(rep: reparationsApi.Reparation) {
  error.value = "";
  const form = getForm(rep.id);
  try {
    await reparationsApi.setDiagnostic(rep.id, form.diagnostic);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}

function addLine(repId: string) {
  getForm(repId).lines.push({
    pieceId: pieces.value[0]?.id ?? "",
    quantity: 1,
  });
}

async function onDevis(rep: reparationsApi.Reparation) {
  error.value = "";
  const form = getForm(rep.id);
  try {
    await reparationsApi.sendDevis(rep.id, form.laborPrice, form.lines);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}

async function onStart(rep: reparationsApi.Reparation) {
  error.value = "";
  try {
    await reparationsApi.startRepair(rep.id);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}

async function onReady(rep: reparationsApi.Reparation) {
  error.value = "";
  try {
    await reparationsApi.markReady(rep.id);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}

async function onRestituer(rep: reparationsApi.Reparation) {
  error.value = "";
  try {
    await reparationsApi.restituer(rep.id);
    await loadReparations();
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur";
  }
}
</script>

<template>
  <div class="max-w-3xl mx-auto p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Espace mécanicien</h1>
    <p v-if="error" class="text-red-600 mb-3">{{ error }}</p>

    <section class="mb-8">
      <h2 class="font-semibold mb-2 text-gray-900">Planning du jour</h2>
      <div class="flex items-center gap-2 mb-3">
        <input
          v-model="planningDate"
          type="date"
          class="border p-2 rounded text-gray-900"
        />
        <button
          @click="loadPlanning"
          class="bg-gray-200 text-gray-900 rounded px-3 py-2"
        >
          Voir
        </button>
      </div>
      <div v-if="planning.length === 0" class="text-gray-600 text-sm">
        Aucun rendez-vous ce jour-là.
      </div>
      <div
        v-for="rdv in planning"
        :key="rdv.id"
        class="border rounded p-3 mb-2"
      >
        <p class="font-medium text-gray-900">
          {{ rdv.startTime }} — {{ rdv.bikeDescription }}
        </p>
        <div class="flex gap-2 mt-2">
          <input
            v-model="getForm(rdv.id).bikeStateAtArrival"
            placeholder="État du vélo à l'arrivée"
            class="border p-2 rounded flex-1 text-gray-900"
          />
          <button
            @click="onDepot(rdv.id)"
            class="bg-blue-600 text-white rounded px-3 py-2"
          >
            Enregistrer le dépôt
          </button>
        </div>
      </div>
    </section>

    <section>
      <h2 class="font-semibold mb-2 text-gray-900">Réparations en cours</h2>
      <div
        v-for="rep in reparations"
        :key="rep.id"
        class="border rounded p-3 mb-3"
      >
        <p class="font-medium mb-1 text-gray-900">
          Statut : {{ reparationsApi.STATUS_LABELS[rep.status] }}
        </p>
        <p class="text-sm text-gray-600 mb-2">{{ rep.bikeStateAtArrival }}</p>
        <p v-if="rep.diagnostic" class="text-sm mb-2 text-gray-900">
          Diagnostic : {{ rep.diagnostic }}
        </p>

        <div v-if="rep.status === 'depose'" class="flex gap-2">
          <input
            v-model="getForm(rep.id).diagnostic"
            placeholder="Diagnostic"
            class="border p-2 rounded flex-1 text-gray-900"
          />
          <button
            @click="onDiagnostic(rep)"
            class="bg-blue-600 text-white rounded px-3 py-2"
          >
            Valider
          </button>
        </div>

        <div v-if="rep.status === 'diagnostic'" class="border-t pt-2 mt-2">
          <p class="text-sm font-medium mb-1 text-gray-900">Devis</p>
          <input
            v-model.number="getForm(rep.id).laborPrice"
            type="number"
            placeholder="Main d'œuvre (€)"
            class="border p-2 rounded w-full mb-2 text-gray-900"
          />
          <div
            v-for="(line, i) in getForm(rep.id).lines"
            :key="i"
            class="flex gap-2 mb-2"
          >
            <select
              v-model="line.pieceId"
              class="border p-2 rounded flex-1 text-gray-900"
            >
              <option v-for="p in pieces" :key="p.id" :value="p.id">
                {{ p.name }} ({{ p.price }} €)
              </option>
            </select>
            <input
              v-model.number="line.quantity"
              type="number"
              min="1"
              class="border p-2 rounded w-20 text-gray-900"
            />
          </div>
          <button
            @click="addLine(rep.id)"
            class="bg-gray-200 rounded px-3 py-1 text-sm mb-2 text-gray-900"
          >
            + Ajouter une pièce
          </button>
          <button
            @click="onDevis(rep)"
            class="bg-blue-600 text-white rounded px-3 py-2 w-full"
          >
            Envoyer le devis
          </button>
        </div>

        <button
          v-if="rep.status === 'devis_accepte'"
          @click="onStart(rep)"
          class="bg-blue-600 text-white rounded px-3 py-2"
        >
          Démarrer la réparation
        </button>
        <button
          v-if="rep.status === 'en_reparation'"
          @click="onReady(rep)"
          class="bg-blue-600 text-white rounded px-3 py-2"
        >
          Marquer prête
        </button>
        <button
          v-if="rep.status === 'prete'"
          @click="onRestituer(rep)"
          class="bg-green-600 text-white rounded px-3 py-2"
        >
          Restituer au client
        </button>
      </div>
    </section>
  </div>
</template>
