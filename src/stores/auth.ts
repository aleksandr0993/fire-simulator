import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSupabase, isSupabaseConfigured } from '@/services/supabase'
import type { PlanTier } from '@/types/database'

export const useAuthStore = defineStore('auth', () => {
  const userId = ref<string | null>(null)
  const email = ref<string | null>(null)
  const planTier = ref<PlanTier>('free')
  const stripeCustomerId = ref<string | null>(null)
  const loading = ref(false)

  async function init() {
    if (!isSupabaseConfigured()) return

    const supabase = getSupabase()
    if (!supabase) return

    loading.value = true
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      userId.value = session.user.id
      email.value = session.user.email ?? null
      await loadSubscription()
    }
    loading.value = false

    supabase.auth.onAuthStateChange(async (_event, session) => {
      userId.value = session?.user?.id ?? null
      email.value = session?.user?.email ?? null
      if (session?.user) {
        await loadSubscription()
      } else {
        planTier.value = 'free'
        stripeCustomerId.value = null
      }
    })
  }

  async function loadSubscription() {
    const supabase = getSupabase()
    if (!supabase || !userId.value) return

    const { data } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId.value)
      .single()

    if (data) {
      planTier.value = data.plan_tier as PlanTier
      stripeCustomerId.value = data.stripe_customer_id
    }
  }

  async function signIn(email: string, password: string) {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp(email: string, password: string) {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
  }

  async function signOut() {
    const supabase = getSupabase()
    if (!supabase) return
    await supabase.auth.signOut()
    userId.value = null
    email.value = null
    planTier.value = 'free'
  }

  async function getAccessToken(): Promise<string | null> {
    const supabase = getSupabase()
    if (!supabase) return null
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token ?? null
  }

  const isAuthenticated = () => Boolean(userId.value)
  const isPro = () => planTier.value === 'pro'

  return {
    userId,
    email,
    planTier,
    stripeCustomerId,
    loading,
    init,
    signIn,
    signUp,
    signOut,
    isAuthenticated,
    isPro,
    loadSubscription,
    getAccessToken,
  }
})
