import { getSupabase } from './supabase'
import type { Plan } from '@/types/database'
import type { ScenarioType, SimulationInputs, SimulationResult } from '@/simulation/types'

export interface PlanWithResult extends Plan {
  latest_result?: {
    id: string
    result: SimulationResult
    seed: number
    scenario_count: number
    share_token: string | null
    is_public: boolean
    created_at: string
  } | null
}

function mapPlanRow(row: Record<string, unknown>): Plan {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    name: row.name as string,
    inputs: row.inputs as Record<string, unknown>,
    scenario_type: row.scenario_type as string,
    is_default: row.is_default as boolean,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  }
}

export async function fetchUserPlans(userId: string): Promise<Plan[]> {
  const supabase = getSupabase()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapPlanRow)
}

export async function countUserPlans(userId: string): Promise<number> {
  const supabase = getSupabase()
  if (!supabase) return 0

  const { count, error } = await supabase
    .from('plans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (error) throw error
  return count ?? 0
}

export async function setDefaultPlan(userId: string, planId: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const { error: clearError } = await supabase
    .from('plans')
    .update({ is_default: false })
    .eq('user_id', userId)
    .neq('id', planId)

  if (clearError) throw clearError

  const { error: setError } = await supabase
    .from('plans')
    .update({ is_default: true })
    .eq('id', planId)
    .eq('user_id', userId)

  if (setError) throw setError
}

export async function createPlan(
  userId: string,
  inputs: SimulationInputs,
  scenarioType: ScenarioType,
  name = 'My Plan',
): Promise<Plan> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const { data, error } = await supabase
    .from('plans')
    .insert({
      user_id: userId,
      name,
      inputs: inputs as unknown as Record<string, unknown>,
      scenario_type: scenarioType,
      is_default: false,
    })
    .select()
    .single()

  if (error) throw error
  const plan = mapPlanRow(data)
  await setDefaultPlan(userId, plan.id)
  return { ...plan, is_default: true }
}

export async function deletePlan(planId: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const { error } = await supabase.from('plans').delete().eq('id', planId)
  if (error) throw error
}

export async function updatePlan(
  planId: string,
  updates: Partial<Pick<Plan, 'name' | 'inputs' | 'scenario_type' | 'is_default'>>,
): Promise<Plan> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const { data, error } = await supabase
    .from('plans')
    .update(updates)
    .eq('id', planId)
    .select()
    .single()

  if (error) throw error
  return mapPlanRow(data)
}

export async function saveSimulationResult(
  planId: string,
  userId: string,
  result: SimulationResult,
): Promise<{ id: string; share_token: string | null }> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const { data, error } = await supabase
    .from('simulation_results')
    .insert({
      plan_id: planId,
      user_id: userId,
      result,
      seed: result.seed,
      scenario_count: result.scenarioCount,
    })
    .select('id, share_token')
    .single()

  if (error) throw error
  return { id: data.id as string, share_token: data.share_token as string | null }
}

export async function fetchLatestResultForPlan(planId: string): Promise<SimulationResult | null> {
  const supabase = getSupabase()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('simulation_results')
    .select('result')
    .eq('plan_id', planId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return data?.result as SimulationResult | null
}

export async function fetchResultByShareToken(token: string): Promise<SimulationResult | null> {
  const supabase = getSupabase()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('simulation_results')
    .select('result')
    .eq('share_token', token)
    .eq('is_public', true)
    .maybeSingle()

  if (error) throw error
  return data?.result as SimulationResult | null
}

export async function publishShareLink(resultId: string): Promise<string> {
  const supabase = getSupabase()
  if (!supabase) throw new Error('Supabase not configured')

  const shareToken = crypto.randomUUID().replace(/-/g, '').slice(0, 16)

  const { data, error } = await supabase
    .from('simulation_results')
    .update({ is_public: true, share_token: shareToken })
    .eq('id', resultId)
    .select('share_token')
    .single()

  if (error) throw error
  return data.share_token as string
}

export function parsePlanInputs(plan: Plan): SimulationInputs {
  return plan.inputs as unknown as SimulationInputs
}
