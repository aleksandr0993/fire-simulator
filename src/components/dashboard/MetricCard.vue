<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    hint?: string
    variant?: 'default' | 'success' | 'warning' | 'danger'
  }>(),
  { variant: 'default' },
)
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
    <p class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ label }}</p>
    <p
      class="mt-1 text-2xl font-semibold"
      :class="{
        'text-slate-800 dark:text-slate-100': variant === 'default' || !variant,
        'text-emerald-600 dark:text-emerald-400': variant === 'success',
        'text-amber-600 dark:text-amber-400': variant === 'warning',
        'text-red-600 dark:text-red-400': variant === 'danger',
      }"
    >
      {{ value }}
    </p>
    <p v-if="hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ hint }}</p>
  </div>
</template>
