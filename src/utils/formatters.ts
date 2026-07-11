import type { Currency } from '@/simulation/types'

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CHF: 'CHF ',
  CAD: 'CA$',
  AUD: 'A$',
}

export function formatCurrency(value: number, currency: Currency = 'USD', compact = false): string {
  const symbol = CURRENCY_SYMBOLS[currency]
  if (compact && Math.abs(value) >= 1000000) {
    return `${symbol}${(value / 1000000).toFixed(1)}M`
  }
  if (compact && Math.abs(value) >= 1000) {
    return `${symbol}${(value / 1000).toFixed(0)}K`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPercent(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`
}

export function formatAgeRange(range: string): string {
  return range === 'None' ? 'No failures observed' : `Ages ${range}`
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateStr))
}
