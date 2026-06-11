<script setup lang="ts">
import { useRouter } from 'vue-router'
import OnboardingForm from '@/components/forms/OnboardingForm.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import Card from '@/components/common/Card.vue'
import { useSimulationStore } from '@/stores/simulation'
import type { SimulationInputs } from '@/simulation/types'

const router = useRouter()
const simulation = useSimulationStore()

async function handleSubmit(inputs: SimulationInputs) {
  simulation.setInputs(inputs)
  simulation.activeScenario = 'base'
  await simulation.run()
  router.push('/dashboard')
}
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-10">
    <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Create your plan</h1>
    <p class="mt-2 text-slate-600 dark:text-slate-400">
      Based on your assumptions, this simulation will estimate possible outcomes. Adjust values to explore different educational scenarios.
    </p>

    <div class="mt-8">
      <Card>
        <OnboardingForm :initial="simulation.inputs" @submit="handleSubmit" />
      </Card>
    </div>

    <div class="mt-8">
      <Disclaimer />
    </div>
  </main>
</template>
