import { runSimulation } from '@/simulation/engine'
import type { SimulationInputs } from '@/simulation/types'

export const DEMO_INPUTS: SimulationInputs = {
  currentAge: 35,
  retirementAge: 55,
  lifeExpectancy: 90,
  currentCapital: 250000,
  annualIncome: 120000,
  annualExpenses: 65000,
  annualContribution: 35000,
  expectedRetirementExpenses: 55000,
  allocation: { stocks: 70, bonds: 25, cash: 5 },
  expectedStockReturn: 0.07,
  stockVolatility: 0.16,
  expectedBondReturn: 0.03,
  bondVolatility: 0.05,
  expectedCashReturn: 0.02,
  expectedInflation: 0.025,
  inflationVolatility: 0.01,
  currency: 'USD',
}

export const DEMO_RESULT = runSimulation(DEMO_INPUTS, { scenarioCount: 2000, seed: 42 })

export const DEFAULT_INPUTS: SimulationInputs = { ...DEMO_INPUTS }
