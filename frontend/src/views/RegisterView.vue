<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ApiError } from "../api/http";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const email = ref("");
const name = ref("");
const phone = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

async function onSubmit() {
  error.value = "";
  loading.value = true;
  try {
    await auth.register({
      email: email.value,
      name: name.value,
      phone: phone.value,
      password: password.value,
    });
    router.push("/login");
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Erreur inattendue";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto mt-10 p-6">
    <h1 class="text-xl font-bold mb-4 text-gray-900">Créer un compte</h1>
    <form @submit.prevent="onSubmit" class="flex flex-col gap-3">
      <input
        v-model="email"
        type="email"
        placeholder="Email"
        required
        class="border p-2 rounded text-gray-900"
      />
      <input
        v-model="name"
        type="text"
        placeholder="Nom"
        required
        class="border p-2 rounded text-gray-900"
      />
      <input
        v-model="phone"
        type="tel"
        placeholder="Téléphone"
        required
        class="border p-2 rounded text-gray-900"
      />
      <input
        v-model="password"
        type="password"
        placeholder="Mot de passe (12 caractères min)"
        required
        class="border p-2 rounded text-gray-900"
      />
      <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
      <button
        type="submit"
        :disabled="loading"
        class="bg-blue-600 text-white rounded p-2"
      >
        {{ loading ? "..." : "S'inscrire" }}
      </button>
    </form>
  </div>
</template>
