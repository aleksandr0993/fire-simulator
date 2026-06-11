import { createSeededRandom, SeededRandom } from './random'
import type {
  FailureAgeBucket,
  SimulationConfig,
  SimulationInputs,
  SimulationResult,
  YearlyPercentiles,
} from './types'

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0
  const index = (p / 100) * (sorted.length - 1)
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  const weight = index - lower
  return sorted[lower] * (1 - weight) + sorted[upper] * weight
}

function computePercentiles(values: number[]): Omit<YearlyPercentiles, 'age'> {
  const sorted = [...values].sort((a, b) => a - b)
  return {
    p10: percentile(sorted, 10),
    p25: percentile(sorted, 25),
    p50: percentile(sorted, 50),
    p75: percentile(sorted, 75),
    p90: percentile(sorted, 90),
  }
}

function buildFailureBuckets(failureAges: number[]): FailureAgeBucket[] {
  if (failureAges.length === 0) {
    return []
  }

  const minAge = Math.min(...failureAges)
  const maxAge = Math.max(...failureAges)
  const bucketSize = Math.max(5, Math.ceil((maxAge - minAge + 1) / 8))
  const buckets: FailureAgeBucket[] = []

  for (let start = minAge; start <= maxAge; start += bucketSize) {
    const end = Math.min(start + bucketSize - 1, maxAge)
    const count = failureAges.filter((age) => age >= start && age <= end).length
    buckets.push({
      ageRange: `${start}–${end}`,
      count,
      minAge: start,
      maxAge: end,
    })
  }

  return buckets
}

function findMostCommonFailureRange(buckets: FailureAgeBucket[]): string {
  if (buckets.length === 0) return 'None'
  const best = buckets.reduce((a, b) => (b.count > a.count ? b : a))
  return best.ageRange
}

interface ScenarioOutcome {
  capitalsByAge: number[]
  failed: boolean
  failureAge: number | null
}

function runSingleScenario(
  inputs: SimulationInputs,
  rng: SeededRandom,
  ages: number[],
): ScenarioOutcome {
  const capitalsByAge: number[] = []
  let capital = inputs.currentCapital
  let cumulativeInflation = 1
  let failed = false
  let failureAge: number | null = null

  const stockWeight = inputs.allocation.stocks / 100
  const bondWeight = inputs.allocation.bonds / 100
  const cashWeight = inputs.allocation.cash / 100

  for (const age of ages) {
    // Portfolio return for this year
    const stockReturn = rng.normal(inputs.expectedStockReturn, inputs.stockVolatility)
    const bondReturn = rng.normal(inputs.expectedBondReturn, inputs.bondVolatility)
    const cashReturn = inputs.expectedCashReturn
    const portfolioReturn = stockWeight * stockReturn + bondWeight * bondReturn + cashWeight * cashReturn

  const inflation = rng.normal(inputs.expectedInflation, inputs.inflationVolatility)

    capital = capital * (1 + portfolioReturn)

    if (age < inputs.retirementAge) {
      capital += inputs.annualContribution
    } else {
      if (age === inputs.retirementAge) {
        cumulativeInflation = 1
      } else {
        cumulativeInflation *= (1 + inflation)
      }
      const expenses = inputs.expectedRetirementExpenses * cumulativeInflation
      capital -= expenses
    }

    if (capital <= 0) {
      capital = 0
      if (!failed) {
        failed = true
        failureAge = age
      }
    }

    capitalsByAge.push(capital)
  }

  return { capitalsByAge, failed, failureAge }
}

export function runSimulation(
  inputs: SimulationInputs,
  config: SimulationConfig = { scenarioCount: 10000 },
): SimulationResult {
  const scenarioCount = config.scenarioCount
  const seed = config.seed ?? Date.now()
  const rng = createSeededRandom(seed)

  const ages: number[] = []
  for (let age = inputs.currentAge; age <= inputs.lifeExpectancy; age++) {
    ages.push(age)
  }

  const allCapitals: number[][] = Array.from({ length: ages.length }, () => [])
  const failureAges: number[] = []
  let successCount = 0

  for (let s = 0; s < scenarioCount; s++) {
    const outcome = runSingleScenario(inputs, rng, ages)
    for (let i = 0; i < ages.length; i++) {
      allCapitals[i].push(outcome.capitalsByAge[i])
    }
    if (outcome.failed) {
      if (outcome.failureAge !== null) {
        failureAges.push(outcome.failureAge)
      }
    } else {
      successCount++
    }
  }

  const yearlyPercentiles: YearlyPercentiles[] = ages.map((age, i) => {
    const pct = computePercentiles(allCapitals[i])
    return { age, ...pct }
  })

  const retirementIndex = inputs.retirementAge - inputs.currentAge
  const finalIndex = ages.length - 1
  const retirementCapitals = allCapitals[retirementIndex]
  const finalCapitals = allCapitals[finalIndex]

  const retirementPct = computePercentiles(retirementCapitals)
  const finalPct = computePercentiles(finalCapitals)

  const failureAgeDistribution = buildFailureBuckets(failureAges)

  return {
    successProbability: successCount / scenarioCount,
    medianCapitalAtRetirement: retirementPct.p50,
    finalCapitalP10: finalPct.p10,
    finalCapitalP50: finalPct.p50,
    finalCapitalP90: finalPct.p90,
    mostCommonFailureAgeRange: findMostCommonFailureRange(failureAgeDistribution),
    yearlyPercentiles,
    failureAgeDistribution,
    scenarioCount,
    seed,
    inputs,
    computedAt: new Date().toISOString(),
  }
}

export function applyScenarioModifiers(
  inputs: SimulationInputs,
  returnMultiplier = 1,
  volatilityMultiplier = 1,
): SimulationInputs {
  return {
    ...inputs,
    expectedStockReturn: inputs.expectedStockReturn * returnMultiplier,
    expectedBondReturn: inputs.expectedBondReturn * returnMultiplier,
    expectedCashReturn: inputs.expectedCashReturn * returnMultiplier,
    stockVolatility: inputs.stockVolatility * volatilityMultiplier,
    bondVolatility: inputs.bondVolatility * volatilityMultiplier,
    inflationVolatility: inputs.inflationVolatility * volatilityMultiplier,
  }
}
