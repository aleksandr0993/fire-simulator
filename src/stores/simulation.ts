import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { runSimulation } from '@/simulation/engine'
import { applyPreset, SCENARIO_PRESETS } from '@/simulation/presets'
import { runSensitivityAnalysis, type SensitivityResult } from '@/simulation/sensitivity'
import type { ScenarioType, SimulationInputs, SimulationResult } from '@/simulation/types'
import { DEFAULT_INPUTS } from '@/demo/demoData'
import { usePlansStore } from './plans'
import type { PersistPlanOptions } from './plans'
import { useAuthStore } from './auth'

interface ScenarioState {
  type: ScenarioType
  inputs: SimulationInputs
  result: SimulationResult | null
}

export const useSimulationStore = defineStore('simulation', () => {
  const inputs = ref<SimulationInputs>({ ...DEFAULT_INPUTS })
  const activeScenario = ref<ScenarioType>('base')
  const scenarioCount = ref(10000)
  const seed = ref<number | undefined>(42)
  const running = ref(false)
  const result = ref<SimulationResult | null>(null)
  const sensitivityResults = ref<SensitivityResult[]>([])
  const comparisonScenarios = ref<ScenarioState[]>([])

  const presets = SCENARIO_PRESETS

  async function run(persistOptions?: PersistPlanOptions) {
    running.value = true
    try {
      const preset = presets.find((p) => p.id === activeScenario.value) ?? presets[0]
      const scenarioInputs = applyPreset(inputs.value, preset)
      result.value = runSimulation(scenarioInputs, {
        scenarioCount: scenarioCount.value,
        seed: seed.value,
      })

      const auth = useAuthStore()
      if (auth.isAuthenticated() && result.value) {
        const plans = usePlansStore()
        await plans.persistPlanAndResult(
          scenarioInputs,
          activeScenario.value,
          result.value,
          persistOptions,
        )
      }
    } finally {
      running.value = false
    }
  }

  async function runComparison() {
    running.value = true
    try {
      comparisonScenarios.value = presets
        .filter((p) => p.id !== 'custom')
        .map((preset) => {
          const scenarioInputs = applyPreset(inputs.value, preset)
          const scenarioResult = runSimulation(scenarioInputs, {
            scenarioCount: Math.min(scenarioCount.value, 3000),
            seed: seed.value,
          })
          return {
            type: preset.id,
            inputs: scenarioInputs,
            result: scenarioResult,
          }
        })
    } finally {
      running.value = false
    }
  }

  async function runSensitivity() {
    running.value = true
    try {
      sensitivityResults.value = runSensitivityAnalysis(
        inputs.value,
        undefined,
        Math.min(scenarioCount.value, 2000),
        seed.value ?? 42,
      )
    } finally {
      running.value = false
    }
  }

  function setInputs(newInputs: Partial<SimulationInputs>) {
    inputs.value = { ...inputs.value, ...newInputs }
  }

  function resetInputs() {
    inputs.value = { ...DEFAULT_INPUTS }
  }

  const successPercent = computed(() =>
    result.value ? Math.round(result.value.successProbability * 100) : 0,
  )

  return {
    inputs,
    activeScenario,
    scenarioCount,
    seed,
    running,
    result,
    sensitivityResults,
    comparisonScenarios,
    presets,
    successPercent,
    run,
    runComparison,
    runSensitivity,
    setInputs,
    resetInputs,
  }
})
