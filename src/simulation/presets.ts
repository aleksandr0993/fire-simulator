import type { ScenarioPreset, SimulationInputs } from './types'

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'base',
    label: 'Base Scenario',
    description: 'Your entered assumptions without modification.',
    returnMultiplier: 1,
    volatilityMultiplier: 1,
  },
  {
    id: 'conservative',
    label: 'Conservative',
    description: 'Lower expected returns and higher volatility stress.',
    returnMultiplier: 0.75,
    volatilityMultiplier: 1.25,
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    description: 'Higher expected returns with elevated volatility.',
    returnMultiplier: 1.15,
    volatilityMultiplier: 1.1,
  },
  {
    id: 'custom',
    label: 'Custom',
    description: 'Fully customizable assumptions.',
    returnMultiplier: 1,
    volatilityMultiplier: 1,
  },
]

export function getPresetById(id: string): ScenarioPreset {
  return SCENARIO_PRESETS.find((p) => p.id === id) ?? SCENARIO_PRESETS[0]
}

export function applyPreset(inputs: SimulationInputs, preset: ScenarioPreset): SimulationInputs {
  const overrides = preset.inputOverrides ?? {}
  const base = { ...inputs, ...overrides }

  if (preset.returnMultiplier && preset.returnMultiplier !== 1) {
    base.expectedStockReturn *= preset.returnMultiplier
    base.expectedBondReturn *= preset.returnMultiplier
    base.expectedCashReturn *= preset.returnMultiplier
  }

  if (preset.volatilityMultiplier && preset.volatilityMultiplier !== 1) {
    base.stockVolatility *= preset.volatilityMultiplier
    base.bondVolatility *= preset.volatilityMultiplier
    base.inflationVolatility *= preset.volatilityMultiplier
  }

  return base
}
