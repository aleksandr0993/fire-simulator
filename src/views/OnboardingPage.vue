<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import OnboardingForm from '@/components/forms/OnboardingForm.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import Card from '@/components/common/Card.vue'
import { useSimulationStore } from '@/stores/simulation'
import { useAuthStore } from '@/stores/auth'
import { usePlansStore } from '@/stores/plans'
import type { SimulationInputs } from '@/simulation/types'

const router = useRouter()
const route = useRoute()
const simulation = useSimulationStore()
const auth = useAuthStore()
const plans = usePlansStore()

const planName = ref('My Plan')
const error = ref('')
const submitting = ref(false)

const isNewPlan = computed(() => route.query.new === '1')
const pageTitle = computed(() => (isNewPlan.value ? 'Create a new plan' : 'Create your plan'))

async function handleSubmit(inputs: SimulationInputs) {
  error.value = ''
  submitting.value = true

  try {
    if (isNewPlan.value && auth.isAuthenticated()) {
      const allowed = await plans.canCreatePlan()
      if (!allowed) {
        error.value = 'Free plan limit reached. Upgrade to Pro for unlimited plans.'
        return
      }
    }

    simulation.setInputs(inputs)
    simulation.activeScenario = 'base'

    const persistOptions = auth.isAuthenticated()
      ? { planName: planName.value.trim() || 'My Plan', forceNew: isNewPlan.value }
      : undefined

    await simulation.run(persistOptions)
    router.push('/dashboard')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to save plan'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-10">
    <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ pageTitle }}</h1>
    <p class="mt-2 text-slate-600 dark:text-slate-400">
      Based on your assumptions, this simulation will estimate possible outcomes. Adjust values to explore different educational scenarios.
    </p>

    <div class="mt-8">
      <Card>
        <label class="mb-6 block">
          <span class="text-sm font-medium text-slate-700 dark:text-slate-300">Plan name</span>
          <input
            v-model="planName"
            type="text"
            maxlength="100"
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            placeholder="My Plan"
          />
        </label>

        <p v-if="error" class="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
          {{ error }}
        </p>

        <OnboardingForm
          :initial="simulation.inputs"
          :submitting="submitting"
          @submit="handleSubmit"
        />
      </Card>
    </div>

    <div class="mt-8">
      <Disclaimer />
    </div>
  </main>
</template>
