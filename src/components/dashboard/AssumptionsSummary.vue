<script setup lang="ts">
import type { SimulationInputs } from '@/simulation/types'
import { formatCurrency, formatPercent } from '@/utils/formatters'

defineProps<{
  inputs: SimulationInputs
}>()
</script>

<template>
  <div class="grid gap-3 text-sm sm:grid-cols-2">
    <div>
      <span class="text-slate-500">Timeline:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">
        Age {{ inputs.currentAge }} → retire {{ inputs.retirementAge }} → {{ inputs.lifeExpectancy }}
      </span>
    </div>
    <div>
      <span class="text-slate-500">Capital:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">{{ formatCurrency(inputs.currentCapital, inputs.currency) }}</span>
    </div>
    <div>
      <span class="text-slate-500">Contribution:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">{{ formatCurrency(inputs.annualContribution, inputs.currency) }}/yr</span>
    </div>
    <div>
      <span class="text-slate-500">Retirement expenses:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">{{ formatCurrency(inputs.expectedRetirementExpenses, inputs.currency) }}/yr</span>
    </div>
    <div>
      <span class="text-slate-500">Allocation:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">
        {{ inputs.allocation.stocks }}% stocks / {{ inputs.allocation.bonds }}% bonds / {{ inputs.allocation.cash }}% cash
      </span>
    </div>
    <div>
      <span class="text-slate-500">Stock assumptions:</span>
      <span class="ml-2 text-slate-800 dark:text-slate-200">
        {{ formatPercent(inputs.expectedStockReturn) }} return, {{ formatPercent(inputs.stockVolatility) }} vol
      </span>
    </div>
  </div>
</template>
