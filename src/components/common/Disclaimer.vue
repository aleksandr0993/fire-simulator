<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'inline' | 'block' | 'footer'
  }>(),
  { variant: 'block' },
)
</script>

<template>
  <div
    :class="[
      'text-sm text-slate-500 dark:text-slate-400',
      variant === 'inline' && 'inline',
      variant === 'block' && 'rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50',
      variant === 'footer' && 'border-t border-slate-200 pt-6 dark:border-slate-700',
    ]"
  >
    <p class="font-medium text-slate-600 dark:text-slate-300">Educational simulation, not financial advice</p>
    <p class="mt-1">
      This tool is an educational financial planning simulator. It does not provide personalized financial advice,
      investment recommendations, or guarantees about future returns. Based on your assumptions, this simulation
      estimates possible outcomes. Consider consulting a qualified financial professional before making financial decisions.
    </p>
  </div>
</template>
