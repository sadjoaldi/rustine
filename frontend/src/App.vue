<script setup lang="ts">
import NavBar from "./components/NavBar.vue";
</script>

<template>
  <div>
    <main class="mx-auto max-w-3xl px-4 py-6">
      <NavBar />
      <RouterView />
    </main>
  </div>
</template>
