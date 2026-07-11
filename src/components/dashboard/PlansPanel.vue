<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePlansStore } from '@/stores/plans'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/utils/formatters'
import { redirectToCheckout, STRIPE_PRICES } from '@/services/stripe'
import { PLAN_LIMITS } from '@/types/database'

const emit = defineEmits<{
  switched: []
}>()

const plansStore = usePlansStore()
const auth = useAuthStore()
const router = useRouter()

const renamingPlanId = ref<string | null>(null)
const renameValue = ref('')
const deletingPlanId = ref<string | null>(null)
const actionLoading = ref(false)

const canCreate = computed(() => {
  if (auth.isPro()) return true
  return plansStore.plans.length < PLAN_LIMITS.free.maxPlans
})

const showUpgradeHint = computed(() => !auth.isPro() && !canCreate.value)

async function handleSwitch(planId: string) {
  if (planId === plansStore.activePlanId) return
  actionLoading.value = true
  try {
    await plansStore.switchPlan(planId)
    emit('switched')
  } finally {
    actionLoading.value = false
  }
}

function startRename(planId: string, currentName: string) {
  renamingPlanId.value = planId
  renameValue.value = currentName
}

function cancelRename() {
  renamingPlanId.value = null
  renameValue.value = ''
}

async function confirmRename(planId: string) {
  const name = renameValue.value.trim()
  if (!name) return
  actionLoading.value = true
  try {
    await plansStore.renamePlan(planId, name)
    cancelRename()
  } finally {
    actionLoading.value = false
  }
}

function requestDelete(planId: string) {
  deletingPlanId.value = planId
}

function cancelDelete() {
  deletingPlanId.value = null
}

async function confirmDelete() {
  if (!deletingPlanId.value) return
  actionLoading.value = true
  try {
    await plansStore.deletePlan(deletingPlanId.value)
    deletingPlanId.value = null
    emit('switched')
  } catch {
    // error surfaced via plansStore.error
  } finally {
    actionLoading.value = false
  }
}

function createPlan() {
  if (!canCreate.value) return
  router.push('/onboarding?new=1')
}

async function handleUpgrade() {
  const token = await auth.getAccessToken()
  if (!token) {
    router.push('/login')
    return
  }
  try {
    await redirectToCheckout(token, STRIPE_PRICES.pro_monthly)
  } catch (e) {
    plansStore.error = e instanceof Error ? e.message : 'Upgrade failed'
  }
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
      <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Your plans</h2>
      <span class="text-xs text-slate-500">{{ plansStore.planCountLabel }}</span>
    </div>

    <div
      v-if="plansStore.error"
      class="mx-3 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300"
    >
      {{ plansStore.error }}
    </div>

    <div v-if="plansStore.loading && plansStore.plans.length === 0" class="flex-1 space-y-3 p-4">
      <div
        v-for="i in 2"
        :key="i"
        class="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
      />
    </div>

    <div
      v-else-if="plansStore.plans.length === 0"
      class="flex flex-1 flex-col items-center justify-center p-6 text-center"
    >
      <p class="text-sm text-slate-600 dark:text-slate-400">No plans yet</p>
      <button
        type="button"
        class="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        @click="createPlan"
      >
        Create your first plan
      </button>
    </div>

    <ul v-else class="flex-1 overflow-y-auto p-2">
      <li
        v-for="plan in plansStore.plans"
        :key="plan.id"
        class="mb-1"
      >
        <div
          class="group rounded-lg border px-3 py-2 transition-colors"
          :class="
            plan.id === plansStore.activePlanId
              ? 'border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20'
              : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/50'
          "
        >
          <div v-if="renamingPlanId === plan.id" class="space-y-2">
            <input
              v-model="renameValue"
              type="text"
              class="w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
              @keyup.enter="confirmRename(plan.id)"
              @keyup.escape="cancelRename"
            />
            <div class="flex gap-2">
              <button
                type="button"
                class="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                :disabled="actionLoading"
                @click="confirmRename(plan.id)"
              >
                Save
              </button>
              <button
                type="button"
                class="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600"
                @click="cancelRename"
              >
                Cancel
              </button>
            </div>
          </div>

          <template v-else>
            <button
              type="button"
              class="w-full text-left"
              :disabled="actionLoading"
              @click="handleSwitch(plan.id)"
            >
              <div class="flex items-start justify-between gap-2">
                <span class="text-sm font-medium text-slate-900 dark:text-white">{{ plan.name }}</span>
                <span
                  v-if="plan.is_default"
                  class="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                >
                  Default
                </span>
              </div>
              <span class="mt-0.5 block text-xs text-slate-500">
                Updated {{ formatDate(plan.updated_at) }}
              </span>
            </button>

            <div class="mt-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                class="text-xs text-blue-600 hover:underline"
                @click.stop="startRename(plan.id, plan.name)"
              >
                Rename
              </button>
              <button
                type="button"
                class="text-xs text-red-600 hover:underline"
                @click.stop="requestDelete(plan.id)"
              >
                Delete
              </button>
            </div>
          </template>
        </div>
      </li>
    </ul>

    <div class="border-t border-slate-200 p-3 dark:border-slate-700">
      <button
        type="button"
        class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
        :disabled="!canCreate || actionLoading"
        @click="createPlan"
      >
        Create plan
      </button>

      <p v-if="showUpgradeHint" class="mt-2 text-center text-xs text-slate-500">
        Free tier allows {{ PLAN_LIMITS.free.maxPlans }} plan.
        <button type="button" class="text-blue-600 hover:underline" @click="handleUpgrade">
          Upgrade to Pro
        </button>
        for unlimited plans.
      </p>
    </div>

  </div>

  <Teleport to="body">
    <div
      v-if="deletingPlanId"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="cancelDelete"
    >
      <div class="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Delete plan?</h3>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This will permanently delete the plan and all saved simulation results. This action cannot be undone.
        </p>
        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600"
            @click="cancelDelete"
          >
            Cancel
          </button>
          <button
            type="button"
            class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            :disabled="actionLoading"
            @click="confirmDelete"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
