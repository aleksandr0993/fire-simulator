<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'

const theme = useThemeStore()
const auth = useAuthStore()
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
      <RouterLink to="/" class="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
        <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm text-white">F</span>
        <span>FIRE Simulator</span>
      </RouterLink>

      <nav class="flex items-center gap-4">
        <RouterLink
          :to="auth.isAuthenticated() ? '/onboarding?new=1' : '/onboarding'"
          class="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          New Plan
        </RouterLink>
        <RouterLink
          to="/dashboard"
          class="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          Dashboard
        </RouterLink>

        <button
          type="button"
          class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          :aria-label="theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="theme.toggle()"
        >
          <span v-if="theme.isDark">☀️</span>
          <span v-else>🌙</span>
        </button>

        <RouterLink
          v-if="!auth.isAuthenticated()"
          to="/login"
          class="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Sign in
        </RouterLink>
        <button
          v-else
          type="button"
          class="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400"
          @click="auth.signOut()"
        >
          Sign out
        </button>
      </nav>
    </div>
  </header>
</template>
