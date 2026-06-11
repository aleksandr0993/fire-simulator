export interface Profile {
  id: string
  email: string
  full_name: string | null
  created_at: string
  updated_at: string
}

export interface Plan {
  id: string
  user_id: string
  name: string
  inputs: Record<string, unknown>
  scenario_type: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface SimulationResultRecord {
  id: string
  plan_id: string
  user_id: string
  result: Record<string, unknown>
  seed: number
  scenario_count: number
  share_token: string | null
  is_public: boolean
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan_tier: 'free' | 'pro'
  status: 'active' | 'cancelled' | 'past_due' | 'trialing'
  current_period_end: string | null
  created_at: string
  updated_at: string
}

export type PlanTier = 'free' | 'pro'

export const PLAN_LIMITS: Record<PlanTier, { maxPlans: number; features: string[] }> = {
  free: {
    maxPlans: 1,
    features: ['basic_simulation'],
  },
  pro: {
    maxPlans: Infinity,
    features: ['basic_simulation', 'scenario_comparison', 'sensitivity_analysis', 'export'],
  },
}
