# Simulation Assumptions & Limitations

## Educational purpose

This simulator is an **educational financial planning tool**. It does not provide personalized financial advice, investment recommendations, or guarantees about future returns.

## Model overview

The Monte Carlo engine runs thousands of independent annual simulations from your current age through life expectancy.

### Each year, the model:

1. Draws random stock and bond returns from normal distributions (mean and volatility you specify)
2. Applies a fixed cash return (no volatility on cash in this MVP)
3. Computes portfolio return as a weighted blend of asset-class returns
4. Grows capital by the portfolio return
5. **Before retirement:** adds your annual contribution
6. **After retirement:** subtracts inflation-adjusted retirement expenses
7. Marks the scenario as **failed** if capital falls to zero or below

### Success probability

The percentage of scenarios where capital remains positive through your life expectancy.

### Percentile bands

For each age, capital values across all scenarios are ranked. P10/P25/P50/P75/P90 show the spread of outcomes.

## What is NOT modeled

- Income taxes on withdrawals or contributions
- Investment fees and expense ratios
- Social Security, pensions, or annuities
- Healthcare cost spikes
- Real estate or other non-portfolio assets
- Debt or liabilities
- Correlation between asset classes beyond the weighted blend
- Serial correlation, regime changes, or fat-tail events
- Pre-retirement living expenses deducted from capital (use contribution to reflect net savings)

## Scenario presets

| Preset | Effect |
|--------|--------|
| Base | Your entered assumptions |
| Conservative | 75% of expected returns, 125% volatility |
| Aggressive | 115% of expected returns, 110% volatility |
| Custom | Your full control |

## Sensitivity analysis

One-variable perturbation: each assumption is increased and decreased independently to show impact on success probability. This is a simplified tornado chart, not a full multivariate sensitivity model.

## Reproducibility

When a seed is provided, the Mulberry32 PRNG produces identical scenario sequences. Without a seed, `Date.now()` is used.

## Recommended language

**Use:** "In this educational scenario…", "Based on your assumptions…", "This simulation estimates possible outcomes…"

**Avoid:** Specific security recommendations, guaranteed return claims, personalized advice phrasing.

**Always include:** "Consider consulting a qualified financial professional."
