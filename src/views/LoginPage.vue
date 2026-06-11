<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Card from '@/components/common/Card.vue'
import Disclaimer from '@/components/common/Disclaimer.vue'
import { useAuthStore } from '@/stores/auth'
import { isSupabaseConfigured } from '@/services/supabase'

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const mode = ref<'signin' | 'signup'>('signin')

async function handleSubmit() {
  error.value = ''
  try {
    if (mode.value === 'signin') {
      await auth.signIn(email.value, password.value)
    } else {
      await auth.signUp(email.value, password.value)
    }
    router.push('/dashboard')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Authentication failed'
  }
}
</script>

<template>
  <main class="mx-auto max-w-md px-4 py-16">
    <Card :title="mode === 'signin' ? 'Sign in' : 'Create account'">
      <p v-if="!isSupabaseConfigured()" class="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
        Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable auth.
        You can still use the simulator without signing in.
      </p>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <label class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">Email</span>
          <input
            v-model="email"
            type="email"
            required
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        <label class="block">
          <span class="text-sm text-slate-600 dark:text-slate-400">Password</span>
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

        <button
          type="submit"
          class="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700"
        >
          {{ mode === 'signin' ? 'Sign in' : 'Sign up' }}
        </button>
      </form>

      <button
        type="button"
        class="mt-4 text-sm text-blue-600 hover:underline"
        @click="mode = mode === 'signin' ? 'signup' : 'signin'"
      >
        {{ mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in' }}
      </button>
    </Card>

    <div class="mt-8">
      <Disclaimer variant="inline" />
    </div>
  </main>
</template>
