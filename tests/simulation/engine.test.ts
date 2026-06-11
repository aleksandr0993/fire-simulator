import { describe, expect, it } from 'vitest'
import { runSimulation } from '@/simulation/engine'
import type { SimulationInputs } from '@/simulation/types'

const baseInputs: SimulationInputs = {
  currentAge: 35,
  retirementAge: 55,
  lifeExpectancy: 90,
  currentCapital: 200000,
  annualIncome: 120000,
  annualExpenses: 60000,
  annualContribution: 30000,
  expectedRetirementExpenses: 50000,
  allocation: { stocks: 70, bonds: 25, cash: 5 },
  expectedStockReturn: 0.07,
  stockVolatility: 0.15,
  expectedBondReturn: 0.03,
  bondVolatility: 0.05,
  expectedCashReturn: 0.02,
  expectedInflation: 0.025,
  inflationVolatility: 0.01,
  currency: 'USD',
}

describe('Monte Carlo simulation engine', () => {
  it('does not produce NaN values', () => {
    const result = runSimulation(baseInputs, { scenarioCount: 500, seed: 12345 })

    expect(Number.isNaN(result.successProbability)).toBe(false)
    expect(Number.isNaN(result.medianCapitalAtRetirement)).toBe(false)

    for (const yp of result.yearlyPercentiles) {
      expect(Number.isNaN(yp.p10)).toBe(false)
      expect(Number.isNaN(yp.p25)).toBe(false)
      expect(Number.isNaN(yp.p50)).toBe(false)
      expect(Number.isNaN(yp.p75)).toBe(false)
      expect(Number.isNaN(yp.p90)).toBe(false)
    }
  })

  it('success probability is between 0 and 1', () => {
    const result = runSimulation(baseInputs, { scenarioCount: 500, seed: 99 })
    expect(result.successProbability).toBeGreaterThanOrEqual(0)
    expect(result.successProbability).toBeLessThanOrEqual(1)
  })

  it('percentiles are ordered correctly', () => {
    const result = runSimulation(baseInputs, { scenarioCount: 500, seed: 42 })

    for (const yp of result.yearlyPercentiles) {
      expect(yp.p10).toBeLessThanOrEqual(yp.p25)
      expect(yp.p25).toBeLessThanOrEqual(yp.p50)
      expect(yp.p50).toBeLessThanOrEqual(yp.p75)
      expect(yp.p75).toBeLessThanOrEqual(yp.p90)
    }
  })

  it('identical seed gives identical results', () => {
    const result1 = runSimulation(baseInputs, { scenarioCount: 200, seed: 777 })
    const result2 = runSimulation(baseInputs, { scenarioCount: 200, seed: 777 })

    expect(result1.successProbability).toBe(result2.successProbability)
    expect(result1.medianCapitalAtRetirement).toBe(result2.medianCapitalAtRetirement)
    expect(result1.finalCapitalP50).toBe(result2.finalCapitalP50)
  })

  it('zero capital / extreme expenses scenario fails', () => {
    const failInputs: SimulationInputs = {
      ...baseInputs,
      currentCapital: 0,
      annualContribution: 0,
      expectedRetirementExpenses: 200000,
    }
    const result = runSimulation(failInputs, { scenarioCount: 500, seed: 1 })
    expect(result.successProbability).toBeLessThan(0.5)
  })

  it('high capital / low expenses scenario succeeds', () => {
    const successInputs: SimulationInputs = {
      ...baseInputs,
      currentCapital: 5000000,
      annualContribution: 100000,
      expectedRetirementExpenses: 20000,
      retirementAge: 60,
    }
    const result = runSimulation(successInputs, { scenarioCount: 500, seed: 2 })
    expect(result.successProbability).toBeGreaterThan(0.9)
  })
})
