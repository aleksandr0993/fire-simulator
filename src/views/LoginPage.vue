<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Card from '@/components/common/Card.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import { useAuthStore } from '@/stores/auth'
import { isSupabaseConfigured } from '@/services/supabase'

type AuthMode = 'signin' | 'signup' | 'forgot' | 'confirm-email' | 'reset-password'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const successMessage = ref('')
const mode = ref<AuthMode>('signin')
const submitting = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const isResetFlow = computed(
  () => mode.value === 'reset-password' || route.query.reset === '1' || auth.isRecoverySession,
)

const cardTitle = computed(() => {
  switch (mode.value) {
    case 'signup':
      return 'Create account'
    case 'forgot':
      return 'Reset password'
    case 'confirm-email':
      return 'Confirm your email'
    case 'reset-password':
      return 'Set new password'
    default:
      return 'Sign in'
  }
})

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

onMounted(() => {
  if (route.query.reset === '1' || auth.isRecoverySession) {
    mode.value = 'reset-password'
  }
  if (route.query.confirmed === '1') {
    successMessage.value = 'Email confirmed! You can now sign in.'
    mode.value = 'signin'
  }
})

function setMode(next: AuthMode) {
  mode.value = next
  error.value = ''
  successMessage.value = ''
}

async function handleSubmit() {
  error.value = ''
  successMessage.value = ''

  if (!isValidEmail(email.value)) {
    error.value = 'Please enter a valid email address.'
    return
  }

  submitting.value = true
  try {
    if (mode.value === 'forgot') {
      await auth.resetPassword(email.value)
      successMessage.value = 'Check your email for a password reset link.'
      return
    }

    if (mode.value === 'reset-password' || isResetFlow.value) {
      if (password.value.length < 6) {
        error.value = 'Password must be at least 6 characters.'
        return
      }
      if (password.value !== confirmPassword.value) {
        error.value = 'Passwords do not match.'
        return
      }
      await auth.updatePassword(password.value)
      successMessage.value = 'Password updated. You can now sign in.'
      password.value = ''
      confirmPassword.value = ''
      mode.value = 'signin'
      router.replace({ path: '/login' })
      return
    }

    if (mode.value === 'signin') {
      await auth.signIn(email.value, password.value)
      router.push('/dashboard')
      return
    }

    if (mode.value === 'signup') {
      if (password.value.length < 6) {
        error.value = 'Password must be at least 6 characters.'
        return
      }
      const { needsEmailConfirmation } = await auth.signUp(email.value, password.value)
      if (needsEmailConfirmation) {
        mode.value = 'confirm-email'
      } else {
        router.push('/dashboard')
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Authentication failed'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="mx-auto max-w-md px-4 py-16">
    <Card :title="cardTitle">
      <p v-if="!isSupabaseConfigured()" class="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
        Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable auth.
        You can still use the simulator without signing in.
      </p>

      <div
        v-if="mode === 'confirm-email'"
        class="space-y-4 text-center"
      >
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-2xl dark:bg-blue-900/30">
          ✉️
        </div>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          We sent a confirmation link to <strong>{{ email }}</strong>.
          Click the link in the email to activate your account, then return here to sign in.
        </p>
        <button
          type="button"
          class="text-sm text-blue-600 hover:underline"
          @click="setMode('signin')"
        >
          Back to sign in
        </button>
      </div>

      <form
        v-else-if="mode === 'reset-password' || isResetFlow"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <label class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">New password</span>
          <div class="relative mt-1">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="6"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 dark:border-slate-600 dark:bg-slate-800"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </label>
        <label class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">Confirm password</span>
          <div class="relative mt-1">
            <input
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              required
              minlength="6"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 dark:border-slate-600 dark:bg-slate-800"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              {{ showConfirmPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </label>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <p v-if="successMessage" class="text-sm text-emerald-600">{{ successMessage }}</p>

        <button
          type="submit"
          class="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          :disabled="submitting"
        >
          {{ submitting ? 'Updating…' : 'Update password' }}
        </button>
      </form>

      <form
        v-else
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <label class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">Email</span>
          <input
            v-model="email"
            type="email"
            required
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>

        <label v-if="mode !== 'forgot'" class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">Password</span>
          <div class="relative mt-1">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="6"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 dark:border-slate-600 dark:bg-slate-800"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </label>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <p v-if="successMessage" class="text-sm text-emerald-600">{{ successMessage }}</p>

        <button
          type="submit"
          class="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          :disabled="submitting"
        >
          <template v-if="submitting">Please wait…</template>
          <template v-else-if="mode === 'forgot'">Send reset link</template>
          <template v-else-if="mode === 'signin'">Sign in</template>
          <template v-else>Sign up</template>
        </button>
      </form>

      <div v-if="mode !== 'confirm-email' && mode !== 'reset-password' && !isResetFlow" class="mt-4 space-y-2 text-sm">
        <button
          v-if="mode === 'signin'"
          type="button"
          class="block text-blue-600 hover:underline"
          @click="setMode('forgot')"
        >
          Forgot password?
        </button>
        <button
          type="button"
          class="block text-blue-600 hover:underline"
          @click="setMode(mode === 'signin' ? 'signup' : mode === 'forgot' ? 'signin' : 'signin')"
        >
          <template v-if="mode === 'signin'">Need an account? Sign up</template>
          <template v-else-if="mode === 'forgot'">Back to sign in</template>
          <template v-else>Already have an account? Sign in</template>
        </button>
      </div>
    </Card>

    <div class="mt-8">
      <Disclaimer variant="inline" />
    </div>
  </main>
</template>
