import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  createPlan,
  countUserPlans,
  fetchLatestResultForPlan,
  fetchUserPlans,
  parsePlanInputs,
  publishShareLink,
  saveSimulationResult,
  updatePlan,
} from '@/services/plans'
import type { Plan } from '@/types/database'
import { PLAN_LIMITS } from '@/types/database'
import type { ScenarioType, SimulationInputs, SimulationResult } from '@/simulation/types'
import { useAuthStore } from './auth'

export const usePlansStore = defineStore('plans', () => {
  const plans = ref<Plan[]>([])
  const activePlanId = ref<string | null>(null)
  const activeResultId = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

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
    planName = 'My Plan',
  ): Promise<{ planId: string; resultId: string } | null> {
    const auth = useAuthStore()
    if (!auth.userId) return null

    loading.value = true
    error.value = null
    try {
      let planId = activePlanId.value

      if (planId) {
        await updatePlan(planId, {
          inputs: inputs as unknown as Record<string, unknown>,
          scenario_type: scenarioType,
          name: planName,
        })
      } else if (await canCreatePlan()) {
        const plan = await createPlan(auth.userId, inputs, scenarioType, planName)
        planId = plan.id
        activePlanId.value = planId
        plans.value.unshift(plan)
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
    activeResultId,
    loading,
    error,
    loadPlans,
    canCreatePlan,
    persistPlanAndResult,
    loadActivePlanResult,
    shareActiveResult,
    setActivePlan,
  }
})
