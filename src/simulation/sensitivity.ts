import { runSimulation } from './engine'
import type { SimulationInputs } from './types'

export interface SensitivityVariable {
  key: string
  label: string
  perturbation: number
  unit: string
}

export interface SensitivityResult {
  variable: string
  label: string
  baseSuccess: number
  lowSuccess: number
  highSuccess: number
  lowDelta: number
  highDelta: number
}

const DEFAULT_VARIABLES: SensitivityVariable[] = [
  { key: 'expectedStockReturn', label: 'Stock Return', perturbation: 0.02, unit: '%' },
  { key: 'stockVolatility', label: 'Stock Volatility', perturbation: 0.03, unit: '%' },
  { key: 'expectedBondReturn', label: 'Bond Return', perturbation: 0.01, unit: '%' },
  { key: 'expectedInflation', label: 'Inflation', perturbation: 0.01, unit: '%' },
  { key: 'annualContribution', label: 'Annual Contribution', perturbation: 5000, unit: '$' },
  { key: 'expectedRetirementExpenses', label: 'Retirement Expenses', perturbation: 10000, unit: '$' },
]

export function runSensitivityAnalysis(
  inputs: SimulationInputs,
  variables = DEFAULT_VARIABLES,
  scenarioCount = 2000,
  seed = 42,
): SensitivityResult[] {
  const baseResult = runSimulation(inputs, { scenarioCount, seed })
  const baseSuccess = baseResult.successProbability

  return variables.map((v) => {
    const lowInputs = { ...inputs, [v.key]: getNumericValue(inputs, v.key) - v.perturbation }
    const highInputs = { ...inputs, [v.key]: getNumericValue(inputs, v.key) + v.perturbation }

    const lowResult = runSimulation(lowInputs, { scenarioCount, seed })
    const highResult = runSimulation(highInputs, { scenarioCount, seed })

    return {
      variable: v.key,
      label: v.label,
      baseSuccess,
      lowSuccess: lowResult.successProbability,
      highSuccess: highResult.successProbability,
      lowDelta: lowResult.successProbability - baseSuccess,
      highDelta: highResult.successProbability - baseSuccess,
    }
  })
}

function getNumericValue(inputs: SimulationInputs, key: string): number {
  const value = (inputs as unknown as Record<string, unknown>)[key]
  return typeof value === 'number' ? value : 0
}

export function getTopSensitivityDrivers(results: SensitivityResult[], limit = 6): SensitivityResult[] {
  return [...results]
    .sort((a, b) => Math.max(Math.abs(b.lowDelta), Math.abs(b.highDelta)) - Math.max(Math.abs(a.lowDelta), Math.abs(a.highDelta)))
    .slice(0, limit)
}
