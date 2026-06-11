<script setup lang="ts">
import { RouterLink } from 'vue-router'
import FanChart from '@/components/charts/FanChart.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import Card from '@/components/common/Card.vue'
import { DEMO_RESULT } from '@/demo/demoData'
import { formatCurrency } from '@/utils/formatters'
import { redirectToCheckout, STRIPE_PRICES } from '@/services/stripe'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

async function upgradeToPro() {
  const token = await auth.getAccessToken()
  if (!token) {
    alert('Войдите в аккаунт для оформления подписки Pro.')
    return
  }
  await redirectToCheckout(token, STRIPE_PRICES.pro_monthly)
}
</script>

<template>
  <main>
    <!-- Hero -->
    <section class="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-4 py-20 dark:border-slate-700 dark:from-slate-900 dark:to-slate-900">
      <div class="mx-auto max-w-4xl text-center">
        <p class="text-sm font-medium uppercase tracking-wider text-blue-600">Educational FIRE Planning</p>
        <h1 class="mt-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Model your retirement with clarity
        </h1>
        <p class="mt-6 text-lg text-slate-600 dark:text-slate-400">
          Run 10,000 Monte Carlo scenarios to explore how your capital might perform from today through retirement.
          Beautiful, interactive charts — designed for understanding, not hype.
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-4">
          <RouterLink
            to="/onboarding"
            class="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
          >
            Start your simulation
          </RouterLink>
          <RouterLink
            to="/dashboard"
            class="rounded-lg border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            View demo dashboard
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Product explanation -->
    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="text-2xl font-bold text-slate-900 dark:text-white">How it works</h2>
      <div class="mt-8 grid gap-8 md:grid-cols-3">
        <div>
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30">1</div>
          <h3 class="mt-4 font-semibold text-slate-800 dark:text-slate-100">Enter your assumptions</h3>
          <p class="mt-2 text-slate-600 dark:text-slate-400">
            Current age, retirement timeline, savings, expenses, portfolio allocation, and return assumptions.
          </p>
        </div>
        <div>
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30">2</div>
          <h3 class="mt-4 font-semibold text-slate-800 dark:text-slate-100">Run Monte Carlo scenarios</h3>
          <p class="mt-2 text-slate-600 dark:text-slate-400">
            The engine simulates thousands of possible futures with randomized returns and inflation each year.
          </p>
        </div>
        <div>
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30">3</div>
          <h3 class="mt-4 font-semibold text-slate-800 dark:text-slate-100">Explore interactive charts</h3>
          <p class="mt-2 text-slate-600 dark:text-slate-400">
            Fan charts, failure distributions, scenario comparisons, and sensitivity analysis help you understand outcomes.
          </p>
        </div>
      </div>
    </section>

    <!-- Example chart -->
    <section class="border-y border-slate-200 bg-slate-50 px-4 py-16 dark:border-slate-700 dark:bg-slate-800/30">
      <div class="mx-auto max-w-6xl">
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-slate-900 dark:text-white">Example simulation</h2>
            <p class="mt-2 text-slate-600 dark:text-slate-400">
              In this educational scenario, a 35-year-old with {{ formatCurrency(250000) }} capital targets retirement at 55.
            </p>
          </div>
          <div class="rounded-lg bg-white px-4 py-2 text-sm dark:bg-slate-800">
            Success probability:
            <span class="font-semibold text-emerald-600">{{ Math.round(DEMO_RESULT.successProbability * 100) }}%</span>
          </div>
        </div>
        <Card>
          <FanChart :data="DEMO_RESULT.yearlyPercentiles" />
        </Card>
      </div>
    </section>

    <!-- Pricing -->
    <section class="mx-auto max-w-6xl px-4 py-16">
      <h2 class="text-2xl font-bold text-slate-900 dark:text-white">Pricing</h2>
      <p class="mt-2 text-slate-600 dark:text-slate-400">Start free. Upgrade when you need deeper analysis.</p>
      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <Card title="Free" subtitle="For exploring the simulator">
          <p class="text-3xl font-bold text-slate-900 dark:text-white">$0</p>
          <ul class="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>✓ One saved plan</li>
            <li>✓ Basic Monte Carlo simulation</li>
            <li>✓ Fan chart & failure histogram</li>
          </ul>
          <RouterLink
            to="/onboarding"
            class="mt-6 inline-block rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            Get started
          </RouterLink>
        </Card>
        <Card title="Pro" subtitle="For serious planning exploration">
          <p class="text-3xl font-bold text-slate-900 dark:text-white">$12<span class="text-base font-normal text-slate-500">/mo</span></p>
          <ul class="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>✓ Unlimited saved plans</li>
            <li>✓ Scenario comparison</li>
            <li>✓ Sensitivity analysis</li>
            <li>✓ Chart export (PNG)</li>
            <li>✓ Public share links</li>
          </ul>
          <button
            type="button"
            class="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            @click="upgradeToPro"
          >
            Upgrade to Pro
          </button>
        </Card>
      </div>
    </section>

    <!-- Disclaimer -->
    <section class="mx-auto max-w-6xl px-4 pb-16">
      <Disclaimer variant="block" />
    </section>
  </main>
</template>
