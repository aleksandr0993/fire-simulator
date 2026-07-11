import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSupabase, isSupabaseConfigured } from '@/services/supabase'
import type { PlanTier } from '@/types/database'

function getAuthRedirectUrl(path: string): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${path}`
  }
  return path
}

function mapAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('email not confirmed') || lower.includes('email_not_confirmed')) {
    return 'Please confirm your email before signing in. Check your inbox for the confirmation link.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }
  return message
}

export const useAuthStore = defineStore('auth', () => {
  const userId = ref<string | null>(null)
  const email = ref<string | null>(null)
  const planTier = ref<PlanTier>('free')
  const stripeCustomerId = ref<string | null>(null)
  const loading = ref(false)
  const emailConfirmed = ref(true)
  const isRecoverySession = ref(false)

  async function init() {
    if (!isSupabaseConfigured()) return

    const supabase = getSupabase()
    if (!supabase) return

    loading.value = true
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      userId.value = session.user.id
      email.value = session.user.email ?? null
      emailConfirmed.value = Boolean(session.user.email_confirmed_at)
      await loadSubscription()
    }
    loading.value = false

    supabase.auth.onAuthStateChange(async (event, session) => {
      userId.value = session?.user?.id ?? null
      email.value = session?.user?.email ?? null
      emailConfirmed.value = Boolean(session?.user?.email_confirmed_at)
      isRecoverySession.value = event === 'PASSWORD_RECOVERY'

      if (session?.user) {
        await loadSubscription()
      } else {
        planTier.value = 'free'
        stripeCustomerId.value = null
        isRecoverySession.value = false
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

  async function signIn(emailAddress: string, password: string) {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailAddress,
      password,
    })
    if (error) throw new Error(mapAuthError(error.message))

    if (data.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut()
      userId.value = null
      email.value = null
      throw new Error(mapAuthError('Email not confirmed'))
    }
  }

  async function signUp(emailAddress: string, password: string): Promise<{ needsEmailConfirmation: boolean }> {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')

    const { data, error } = await supabase.auth.signUp({
      email: emailAddress,
      password,
      options: {
        emailRedirectTo: getAuthRedirectUrl('/login?confirmed=1'),
      },
    })
    if (error) throw new Error(mapAuthError(error.message))

    const needsEmailConfirmation = !data.session
    if (needsEmailConfirmation) {
      await supabase.auth.signOut()
      userId.value = null
      email.value = emailAddress
    }

    return { needsEmailConfirmation }
  }

  async function resetPassword(emailAddress: string) {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')

    const { error } = await supabase.auth.resetPasswordForEmail(emailAddress, {
      redirectTo: getAuthRedirectUrl('/login?reset=1'),
    })
    if (error) throw new Error(mapAuthError(error.message))
  }

  async function updatePassword(newPassword: string) {
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase not configured')

    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw new Error(mapAuthError(error.message))
    isRecoverySession.value = false
  }

  async function signOut() {
    const supabase = getSupabase()
    if (!supabase) return
    await supabase.auth.signOut()
    userId.value = null
    email.value = null
    planTier.value = 'free'
    emailConfirmed.value = true
    isRecoverySession.value = false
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
    emailConfirmed,
    isRecoverySession,
    init,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    isAuthenticated,
    isPro,
    loadSubscription,
    getAccessToken,
  }
})
