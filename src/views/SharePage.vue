<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import FanChart from '@/components/charts/FanChart.vue'
import Card from '@/components/common/Card.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import MetricCard from '@/components/dashboard/MetricCard.vue'
import { fetchResultByShareToken } from '@/services/plans'
import { DEMO_RESULT } from '@/demo/demoData'
import { formatCurrency } from '@/utils/formatters'
import { WATERMARK_TEXT } from '@/utils/exportChart'
import type { SimulationResult } from '@/simulation/types'

const route = useRoute()
const token = computed(() => route.params.token as string)
const snapshot = ref<SimulationResult | null>(null)
const loading = ref(true)
const notFound = ref(false)

onMounted(async () => {
  const result = await fetchResultByShareToken(token.value)
  if (result) {
    snapshot.value = result
  } else {
    notFound.value = true
    snapshot.value = DEMO_RESULT
  }
  loading.value = false
})
</script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-10">
    <div class="text-center">
      <p class="text-sm font-medium text-blue-600">Shared simulation snapshot</p>
      <h1 class="mt-2 text-2xl font-bold text-slate-900 dark:text-white">FIRE Monte Carlo Results</h1>
      <p class="mt-2 text-sm text-slate-500">Snapshot ID: {{ token }}</p>
      <p class="mt-1 text-xs text-slate-400">{{ WATERMARK_TEXT }}</p>
      <p v-if="notFound" class="mt-2 text-sm text-amber-600">
        Снимок не найден — показан демо-результат.
      </p>
    </div>

    <div v-if="loading" class="mt-8 text-center text-slate-500">Загрузка…</div>

    <template v-else-if="snapshot">
      <div class="mt-8 grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Success probability"
          :value="`${Math.round(snapshot.successProbability * 100)}%`"
          variant="success"
        />
        <MetricCard
          label="Median at retirement"
          :value="formatCurrency(snapshot.medianCapitalAtRetirement, snapshot.inputs.currency)"
        />
        <MetricCard
          label="Final P50"
          :value="formatCurrency(snapshot.finalCapitalP50, snapshot.inputs.currency)"
        />
      </div>

      <div class="mt-8">
        <Card>
          <FanChart :data="snapshot.yearlyPercentiles" :currency="snapshot.inputs.currency" />
        </Card>
      </div>
    </template>

    <div class="mt-8">
      <Disclaimer />
    </div>
  </main>
</template>
