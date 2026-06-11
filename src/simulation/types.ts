export type Currency = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'CAD' | 'AUD'

export interface PortfolioAllocation {
  stocks: number
  bonds: number
  cash: number
}

export interface SimulationInputs {
  currentAge: number
  retirementAge: number
  lifeExpectancy: number
  currentCapital: number
  annualIncome: number
  annualExpenses: number
  annualContribution: number
  expectedRetirementExpenses: number
  allocation: PortfolioAllocation
  expectedStockReturn: number
  stockVolatility: number
  expectedBondReturn: number
  bondVolatility: number
  expectedCashReturn: number
  expectedInflation: number
  inflationVolatility: number
  currency: Currency
}

export interface SimulationConfig {
  scenarioCount: number
  seed?: number
}

export interface YearlyPercentiles {
  age: number
  p10: number
  p25: number
  p50: number
  p75: number
  p90: number
}

export interface FailureAgeBucket {
  ageRange: string
  count: number
  minAge: number
  maxAge: number
}

export interface SimulationResult {
  successProbability: number
  medianCapitalAtRetirement: number
  finalCapitalP10: number
  finalCapitalP50: number
  finalCapitalP90: number
  mostCommonFailureAgeRange: string
  yearlyPercentiles: YearlyPercentiles[]
  failureAgeDistribution: FailureAgeBucket[]
  scenarioCount: number
  seed: number
  inputs: SimulationInputs
  computedAt: string
}

export type ScenarioType = 'base' | 'conservative' | 'aggressive' | 'custom'

export interface ScenarioPreset {
  id: ScenarioType
  label: string
  description: string
  inputOverrides?: Partial<SimulationInputs>
  returnMultiplier?: number
  volatilityMultiplier?: number
}
