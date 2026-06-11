<script setup lang="ts">
import { useSimulationStore } from '@/stores/simulation'
import { useAuthStore } from '@/stores/auth'

const simulation = useSimulationStore()
const auth = useAuthStore()

async function handleRun() {
  await simulation.run()
}

async function handleComparison() {
  if (!auth.isPro()) {
    alert('Scenario comparison is available on the Pro plan.')
    return
  }
  await simulation.runComparison()
}

async function handleSensitivity() {
  if (!auth.isPro()) {
    alert('Sensitivity analysis is available on the Pro plan.')
    return
  }
  await simulation.runSensitivity()
}
</script>

<template>
  <div class="flex flex-wrap items-end gap-4">
    <label class="block">
      <span class="text-xs text-slate-500">Scenario</span>
      <select
        v-model="simulation.activeScenario"
        class="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
      >
        <option v-for="preset in simulation.presets" :key="preset.id" :value="preset.id">
          {{ preset.label }}
        </option>
      </select>
    </label>

    <label class="block">
      <span class="text-xs text-slate-500">Scenarios</span>
      <select
        v-model.number="simulation.scenarioCount"
        class="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
      >
        <option :value="1000">1,000</option>
        <option :value="5000">5,000</option>
        <option :value="10000">10,000</option>
      </select>
    </label>

    <label class="block">
      <span class="text-xs text-slate-500">Seed (optional)</span>
      <input
        v-model.number="simulation.seed"
        type="number"
        placeholder="Random"
        class="mt-1 w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
      />
    </label>

    <button
      type="button"
      class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      :disabled="simulation.running"
      @click="handleRun"
    >
      {{ simulation.running ? 'Running…' : 'Re-run' }}
    </button>

    <button
      type="button"
      class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      :disabled="simulation.running"
      @click="handleComparison"
    >
      Compare scenarios
    </button>

    <button
      type="button"
      class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      :disabled="simulation.running"
      @click="handleSensitivity"
    >
      Sensitivity
    </button>
  </div>
</template>
