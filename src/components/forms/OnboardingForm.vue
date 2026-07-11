<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Currency, SimulationInputs } from '@/simulation/types'

const props = defineProps<{
  initial?: SimulationInputs
  submitting?: boolean
}>()

const emit = defineEmits<{
  submit: [inputs: SimulationInputs]
}>()

const form = reactive<SimulationInputs>({
  currentAge: props.initial?.currentAge ?? 35,
  retirementAge: props.initial?.retirementAge ?? 55,
  lifeExpectancy: props.initial?.lifeExpectancy ?? 90,
  currentCapital: props.initial?.currentCapital ?? 250000,
  annualIncome: props.initial?.annualIncome ?? 120000,
  annualExpenses: props.initial?.annualExpenses ?? 65000,
  annualContribution: props.initial?.annualContribution ?? 35000,
  expectedRetirementExpenses: props.initial?.expectedRetirementExpenses ?? 55000,
  allocation: { ...props.initial?.allocation ?? { stocks: 70, bonds: 25, cash: 5 } },
  expectedStockReturn: props.initial?.expectedStockReturn ?? 0.07,
  stockVolatility: props.initial?.stockVolatility ?? 0.16,
  expectedBondReturn: props.initial?.expectedBondReturn ?? 0.03,
  bondVolatility: props.initial?.bondVolatility ?? 0.05,
  expectedCashReturn: props.initial?.expectedCashReturn ?? 0.02,
  expectedInflation: props.initial?.expectedInflation ?? 0.025,
  inflationVolatility: props.initial?.inflationVolatility ?? 0.01,
  currency: props.initial?.currency ?? 'USD',
})

watch(
  () => props.initial,
  (val) => {
    if (val) Object.assign(form, val, { allocation: { ...val.allocation } })
  },
)

const currencies: Currency[] = ['USD', 'EUR', 'GBP', 'CHF', 'CAD', 'AUD']

function allocationTotal(): number {
  return form.allocation.stocks + form.allocation.bonds + form.allocation.cash
}

function handleSubmit() {
  if (allocationTotal() !== 100) {
    alert('Portfolio allocation must total 100%.')
    return
  }
  emit('submit', { ...form, allocation: { ...form.allocation } })
}
</script>

<template>
  <form class="space-y-8" @submit.prevent="handleSubmit">
  <section>
    <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Life & timeline</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Current age</span>
        <input v-model.number="form.currentAge" type="number" min="18" max="100" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Retirement age</span>
        <input v-model.number="form.retirementAge" type="number" min="30" max="100" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Life expectancy</span>
        <input v-model.number="form.lifeExpectancy" type="number" min="50" max="120" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
    </div>
  </section>

  <section>
    <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Finances</h2>
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Current capital</span>
        <input v-model.number="form.currentCapital" type="number" min="0" step="1000" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Annual income</span>
        <input v-model.number="form.annualIncome" type="number" min="0" step="1000" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Annual expenses</span>
        <input v-model.number="form.annualExpenses" type="number" min="0" step="1000" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Annual contribution</span>
        <input v-model.number="form.annualContribution" type="number" min="0" step="1000" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Expected retirement expenses (annual)</span>
        <input v-model.number="form.expectedRetirementExpenses" type="number" min="0" step="1000" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Currency</span>
        <select v-model="form.currency" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800">
          <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
    </div>
  </section>

  <section>
    <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Portfolio allocation (%)</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Stocks</span>
        <input v-model.number="form.allocation.stocks" type="number" min="0" max="100" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Bonds</span>
        <input v-model.number="form.allocation.bonds" type="number" min="0" max="100" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Cash</span>
        <input v-model.number="form.allocation.cash" type="number" min="0" max="100" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
    </div>
    <p class="mt-2 text-sm" :class="allocationTotal() === 100 ? 'text-emerald-600' : 'text-amber-600'">
      Total: {{ allocationTotal() }}% {{ allocationTotal() !== 100 ? '(must equal 100%)' : '' }}
    </p>
  </section>

  <section>
    <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Return assumptions (annual)</h2>
    <p class="mb-4 text-sm text-slate-500">Enter as decimals (e.g. 0.07 for 7%). These are educational assumptions, not predictions.</p>
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Expected stock return</span>
        <input v-model.number="form.expectedStockReturn" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Stock volatility</span>
        <input v-model.number="form.stockVolatility" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Expected bond return</span>
        <input v-model.number="form.expectedBondReturn" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Bond volatility</span>
        <input v-model.number="form.bondVolatility" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Expected cash return</span>
        <input v-model.number="form.expectedCashReturn" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Expected inflation</span>
        <input v-model.number="form.expectedInflation" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
      <label class="block">
        <span class="text-sm text-slate-600 dark:text-slate-400">Inflation volatility</span>
        <input v-model.number="form.inflationVolatility" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
      </label>
    </div>
  </section>

  <button
    type="submit"
    class="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    :disabled="props.submitting"
  >
    {{ props.submitting ? 'Running…' : 'Run simulation' }}
  </button>
  </form>
</template>
