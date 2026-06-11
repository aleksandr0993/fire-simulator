<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
}>()
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
    <div v-if="title" class="mb-4">
      <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100">{{ title }}</h3>
      <p v-if="subtitle" class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{{ subtitle }}</p>
    </div>
    <slot />
  </div>
</template>
