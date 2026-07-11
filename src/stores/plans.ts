import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  createPlan,
  countUserPlans,
  deletePlan as deletePlanService,
  fetchLatestResultForPlan,
  fetchUserPlans,
  parsePlanInputs,
  publishShareLink,
  saveSimulationResult,
  setDefaultPlan,
  updatePlan,
} from '@/services/plans'
import type { Plan } from '@/types/database'
import { PLAN_LIMITS } from '@/types/database'
import type { ScenarioType, SimulationInputs, SimulationResult } from '@/simulation/types'
import { useAuthStore } from './auth'
import { useSimulationStore } from './simulation'

export interface PersistPlanOptions {
  planName?: string
  forceNew?: boolean
}

export function pickNextPlanAfterDelete(
  plans: Plan[],
  deletedPlanId: string,
  activePlanId: string | null,
): string | null {
  if (activePlanId !== deletedPlanId) return activePlanId
  const remaining = plans.filter((p) => p.id !== deletedPlanId)
  if (remaining.length === 0) return null
  const defaultPlan = remaining.find((p) => p.is_default) ?? remaining[0]
  return defaultPlan.id
}

export const usePlansStore = defineStore('plans', () => {
  const plans = ref<Plan[]>([])
  const activePlanId = ref<string | null>(null)
  const activeResultId = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activePlan = computed(() =>
    plans.value.find((p) => p.id === activePlanId.value) ?? null,
  )

  const planCountLabel = computed(() => {
    const auth = useAuthStore()
    const max = auth.isPro() ? '∞' : String(PLAN_LIMITS.free.maxPlans)
    return `${plans.value.length} of ${max} plans`
  })

  async function loadPlans() {
    const auth = useAuthStore()
    if (!auth.userId) return

    loading.value = true
    error.value = null
    try {
      plans.value = await fetchUserPlans(auth.userId)
      if (!activePlanId.value && plans.value.length > 0) {
        const defaultPlan = plans.value.find((p) => p.is_default) ?? plans.value[0]
        activePlanId.value = defaultPlan.id
      } else if (activePlanId.value && !plans.value.some((p) => p.id === activePlanId.value)) {
        activePlanId.value = plans.value[0]?.id ?? null
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load plans'
    } finally {
      loading.value = false
    }
  }

  async function canCreatePlan(): Promise<boolean> {
    const auth = useAuthStore()
    if (!auth.userId) return false
    if (auth.isPro()) return true
    const count = await countUserPlans(auth.userId)
    return count < PLAN_LIMITS.free.maxPlans
  }

  async function persistPlanAndResult(
    inputs: SimulationInputs,
    scenarioType: ScenarioType,
    result: SimulationResult,
    options: PersistPlanOptions = {},
  ): Promise<{ planId: string; resultId: string } | null> {
    const auth = useAuthStore()
    if (!auth.userId) return null

    const planName = options.planName ?? 'My Plan'
    const forceNew = options.forceNew ?? false

    loading.value = true
    error.value = null
    try {
      let planId = forceNew ? null : activePlanId.value

      if (forceNew) {
        if (!(await canCreatePlan())) {
          throw new Error('Free plan limit reached. Upgrade to Pro for unlimited plans.')
        }
        const plan = await createPlan(auth.userId, inputs, scenarioType, planName)
        planId = plan.id
        activePlanId.value = planId
      } else if (planId) {
        await updatePlan(planId, {
          inputs: inputs as unknown as Record<string, unknown>,
          scenario_type: scenarioType,
          name: planName,
        })
      } else if (await canCreatePlan()) {
        const plan = await createPlan(auth.userId, inputs, scenarioType, planName)
        planId = plan.id
        activePlanId.value = planId
      } else {
        throw new Error('Free plan limit reached. Upgrade to Pro for unlimited plans.')
      }

      const saved = await saveSimulationResult(planId!, auth.userId, result)
      activeResultId.value = saved.id
      await loadPlans()
      return { planId: planId!, resultId: saved.id }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to save plan'
      return null
    } finally {
      loading.value = false
    }
  }

  async function switchPlan(planId: string): Promise<void> {
    const auth = useAuthStore()
    if (!auth.userId) return

    loading.value = true
    error.value = null
    try {
      activePlanId.value = planId
      await setDefaultPlan(auth.userId, planId)

      plans.value = plans.value.map((p) => ({
        ...p,
        is_default: p.id === planId,
      }))

      const plan = plans.value.find((p) => p.id === planId)
      const simulation = useSimulationStore()

      if (plan) {
        const planInputs = parsePlanInputs(plan)
        simulation.setInputs(planInputs)
        simulation.activeScenario = plan.scenario_type as ScenarioType
      }

      simulation.comparisonScenarios = []
      simulation.sensitivityResults = []

      const savedResult = await fetchLatestResultForPlan(planId)
      if (savedResult) {
        simulation.result = savedResult
      } else {
        simulation.result = null
        await simulation.run()
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to switch plan'
    } finally {
      loading.value = false
    }
  }

  async function renamePlan(planId: string, name: string): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const updated = await updatePlan(planId, { name })
      const index = plans.value.findIndex((p) => p.id === planId)
      if (index !== -1) {
        plans.value[index] = updated
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to rename plan'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deletePlan(planId: string): Promise<void> {
    const auth = useAuthStore()
    if (!auth.userId) return

    loading.value = true
    error.value = null
    try {
      await deletePlanService(planId)

      const nextPlanId = pickNextPlanAfterDelete(plans.value, planId, activePlanId.value)
      plans.value = plans.value.filter((p) => p.id !== planId)

      if (activePlanId.value === planId) {
        activePlanId.value = nextPlanId
        activeResultId.value = null

        if (nextPlanId) {
          await switchPlan(nextPlanId)
        } else {
          const simulation = useSimulationStore()
          simulation.result = null
          simulation.comparisonScenarios = []
          simulation.sensitivityResults = []
        }
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete plan'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createNewPlan(
    name: string,
    inputs?: SimulationInputs,
    scenarioType: ScenarioType = 'base',
  ): Promise<Plan | null> {
    const auth = useAuthStore()
    if (!auth.userId) return null

    if (!(await canCreatePlan())) {
      error.value = 'Free plan limit reached. Upgrade to Pro for unlimited plans.'
      return null
    }

    loading.value = true
    error.value = null
    try {
      const simulation = useSimulationStore()
      const planInputs = inputs ?? simulation.inputs
      const plan = await createPlan(auth.userId, planInputs, scenarioType, name)
      activePlanId.value = plan.id
      await loadPlans()
      return plan
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create plan'
      return null
    } finally {
      loading.value = false
    }
  }

  async function loadActivePlanResult(): Promise<SimulationResult | null> {
    if (!activePlanId.value) return null
    return fetchLatestResultForPlan(activePlanId.value)
  }

  async function shareActiveResult(): Promise<string | null> {
    if (!activeResultId.value) return null
    try {
      return await publishShareLink(activeResultId.value)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create share link'
      return null
    }
  }

  function setActivePlan(planId: string) {
    activePlanId.value = planId
    const plan = plans.value.find((p) => p.id === planId)
    if (plan) {
      return parsePlanInputs(plan)
    }
    return null
  }

  return {
    plans,
    activePlanId,
    activePlan,
    activeResultId,
    loading,
    error,
    planCountLabel,
    loadPlans,
    canCreatePlan,
    persistPlanAndResult,
    switchPlan,
    renamePlan,
    deletePlan,
    createNewPlan,
    loadActivePlanResult,
    shareActiveResult,
    setActivePlan,
  }
})
