/**
 * Mulberry32 seeded PRNG for reproducible Monte Carlo runs.
 */
export class SeededRandom {
  private state: number

  constructor(seed: number) {
    this.state = seed >>> 0
  }

  /** Returns a float in [0, 1). */
  next(): number {
    let t = (this.state += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  /** Box-Muller transform for normal distribution. */
  normal(mean = 0, stdDev = 1): number {
    const u1 = this.next()
    const u2 = this.next()
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    return mean + z * stdDev
  }
}

export function createSeededRandom(seed?: number): SeededRandom {
  const effectiveSeed = seed ?? Date.now()
  return new SeededRandom(effectiveSeed)
}
