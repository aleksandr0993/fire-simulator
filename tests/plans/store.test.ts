import { describe, expect, it } from 'vitest'
import { pickNextPlanAfterDelete } from '@/stores/plans'
import type { Plan } from '@/types/database'

function makePlan(id: string, isDefault = false): Plan {
  return {
    id,
    user_id: 'user-1',
    name: `Plan ${id}`,
    inputs: {},
    scenario_type: 'base',
    is_default: isDefault,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  }
}

describe('pickNextPlanAfterDelete', () => {
  it('keeps active plan when deleting a different plan', () => {
    const plans = [makePlan('a', true), makePlan('b')]
    expect(pickNextPlanAfterDelete(plans, 'b', 'a')).toBe('a')
  })

  it('switches to default plan when active plan is deleted', () => {
    const plans = [makePlan('a', true), makePlan('b')]
    expect(pickNextPlanAfterDelete(plans, 'a', 'a')).toBe('b')
  })

  it('returns null when last plan is deleted', () => {
    const plans = [makePlan('a', true)]
    expect(pickNextPlanAfterDelete(plans, 'a', 'a')).toBeNull()
  })

  it('falls back to first remaining plan when no default exists', () => {
    const plans = [makePlan('a'), makePlan('b')]
    expect(pickNextPlanAfterDelete(plans, 'a', 'a')).toBe('b')
  })
})
