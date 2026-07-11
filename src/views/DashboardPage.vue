<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import FanChart from '@/components/charts/FanChart.vue'
import FailureHistogram from '@/components/charts/FailureHistogram.vue'
import ScenarioComparisonChart from '@/components/charts/ScenarioComparisonChart.vue'
import TornadoChart from '@/components/charts/TornadoChart.vue'
import Card from '@/components/common/Card.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import MetricCard from '@/components/dashboard/MetricCard.vue'
import AssumptionsSummary from '@/components/dashboard/AssumptionsSummary.vue'
import ScenarioControls from '@/components/dashboard/ScenarioControls.vue'
import PlansPanel from '@/components/dashboard/PlansPanel.vue'
import { useSimulationStore } from '@/stores/simulation'
import { useAuthStore } from '@/stores/auth'
import { usePlansStore } from '@/stores/plans'
import { formatCurrency, formatAgeRange } from '@/utils/formatters'
import { exportChartAsPng } from '@/utils/exportChart'
import { DEMO_RESULT } from '@/demo/demoData'
import type { SimulationResult } from '@/simulation/types'

const simulation = useSimulationStore()
const auth = useAuthStore()
const plans = usePlansStore()
const router = useRouter()
const route = useRoute()
const fanChartRef = ref<InstanceType<typeof FanChart> | null>(null)
const mobilePlansOpen = ref(false)

const comparisonScenariosWithResults = computed(() =>
  simulation.comparisonScenarios
    .filter((s) => s.result !== null)
    .map((s) => ({ type: s.type, result: s.result as SimulationResult })),
)

const showPlansPanel = computed(() => auth.isAuthenticated())

async function loadDashboard() {
  if (auth.isAuthenticated()) {
    await plans.loadPlans()

    if (plans.activePlanId) {
      const planInputs = plans.setActivePlan(plans.activePlanId)
      if (planInputs) {
        simulation.setInputs(planInputs)
      }

      const savedResult = await plans.loadActivePlanResult()
      if (savedResult) {
        simulation.result = savedResult
        return
      }
    }
  }

  if (!simulation.result) {
    simulation.setInputs(DEMO_RESULT.inputs)
    await simulation.run()
  }
}

onMounted(async () => {
  if (route.query.checkout === 'success') {
    await auth.loadSubscription()
  }
  await loadDashboard()
})

function onPlanSwitched() {
  mobilePlansOpen.value = false
}

function getSuccessVariant(): 'success' | 'warning' | 'danger' {
  const p = simulation.result?.successProbability ?? 0
  if (p >= 0.75) return 'success'
  if (p >= 0.5) return 'warning'
  return 'danger'
}

async function exportChart() {
  if (!auth.isPro()) {
    alert('Chart export is available on the Pro plan.')
    return
  }
  const svg = fanChartRef.value?.svgRef
  if (svg) {
    await exportChartAsPng(svg, 'fire-fan-chart.png')
  }
}

async function shareSnapshot() {
  if (!auth.isPro()) {
    alert('Публичный шаринг доступен на тарифе Pro.')
    return
  }
  const token = await plans.shareActiveResult()
  if (token) {
    router.push(`/share/${token}`)
  } else if (!plans.activeResultId) {
    alert('Сначала сохраните результат симуляции (перезапустите расчёт).')
  }
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8">
    <div class="flex gap-6">
      <aside
        v-if="showPlansPanel"
        class="hidden w-72 shrink-0 lg:block"
      >
        <div class="sticky top-20 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <PlansPanel @switched="onPlanSwitched" />
        </div>
      </aside>

      <main class="min-w-0 flex-1">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex items-center gap-3">
              <button
                v-if="showPlansPanel"
                type="button"
                class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm lg:hidden dark:border-slate-600"
                @click="mobilePlansOpen = true"
              >
                Plans
              </button>
              <div>
                <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Simulation dashboard</h1>
                <p
                  v-if="plans.activePlan"
                  class="mt-0.5 text-sm text-slate-500"
                >
                  {{ plans.activePlan.name }}
                </p>
              </div>
            </div>
            <p class="mt-1 text-slate-600 dark:text-slate-400">
              In this educational scenario, outcomes are estimated from your assumptions — not guaranteed.
            </p>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
              @click="exportChart"
            >
              Export PNG
            </button>
            <button
              type="button"
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
              @click="shareSnapshot"
            >
              Share
            </button>
          </div>
        </div>

        <div class="mt-6">
          <ScenarioControls />
        </div>

        <div v-if="simulation.result" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Success probability"
            :value="`${simulation.successPercent}%`"
            hint="Scenarios where capital lasts through life expectancy"
            :variant="getSuccessVariant()"
          />
          <MetricCard
            label="Median capital at retirement"
            :value="formatCurrency(simulation.result.medianCapitalAtRetirement, simulation.result.inputs.currency)"
          />
          <MetricCard
            label="Final capital (P10 / P50 / P90)"
            :value="`${formatCurrency(simulation.result.finalCapitalP10, simulation.result.inputs.currency, true)} / ${formatCurrency(simulation.result.finalCapitalP50, simulation.result.inputs.currency, true)} / ${formatCurrency(simulation.result.finalCapitalP90, simulation.result.inputs.currency, true)}`"
          />
          <MetricCard
            label="Most common failure age"
            :value="formatAgeRange(simulation.result.mostCommonFailureAgeRange)"
          />
        </div>

        <div class="mt-8">
          <Card title="Assumptions summary">
            <AssumptionsSummary v-if="simulation.result" :inputs="simulation.result.inputs" />
          </Card>
        </div>

        <div class="mt-8">
          <Card title="Capital projection fan chart" subtitle="P10 / P25 / P50 / P75 / P90 by age">
            <FanChart
              v-if="simulation.result"
              ref="fanChartRef"
              :data="simulation.result.yearlyPercentiles"
              :currency="simulation.result.inputs.currency"
            />
          </Card>
        </div>

        <div class="mt-8 grid gap-8 lg:grid-cols-2">
          <Card title="Failure age distribution" subtitle="When scenarios run out of capital">
            <FailureHistogram
              v-if="simulation.result"
              :data="simulation.result.failureAgeDistribution"
            />
          </Card>

          <Card
            v-if="simulation.comparisonScenarios.length"
            title="Scenario comparison"
            subtitle="Base vs conservative vs aggressive (median path)"
          >
            <ScenarioComparisonChart :scenarios="comparisonScenariosWithResults" />
          </Card>
        </div>

        <div v-if="simulation.sensitivityResults.length" class="mt-8">
          <Card
            title="Sensitivity analysis"
            subtitle="How success probability changes when assumptions are perturbed"
          >
            <TornadoChart :data="simulation.sensitivityResults" />
          </Card>
        </div>

        <div class="mt-8">
          <Disclaimer />
        </div>
      </main>
    </div>

    <Teleport to="body">
      <div
        v-if="mobilePlansOpen && showPlansPanel"
        class="fixed inset-0 z-50 lg:hidden"
      >
        <div
          class="absolute inset-0 bg-black/40"
          @click="mobilePlansOpen = false"
        />
        <aside class="absolute inset-y-0 left-0 w-80 max-w-[85vw] bg-white shadow-xl dark:bg-slate-900">
          <div class="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <h2 class="font-semibold text-slate-900 dark:text-white">Plans</h2>
            <button
              type="button"
              class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              @click="mobilePlansOpen = false"
            >
              ✕
            </button>
          </div>
          <PlansPanel @switched="onPlanSwitched" />
        </aside>
      </div>
    </Teleport>
  </div>
</template>
