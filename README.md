# FIRE Simulator

An educational Monte Carlo finance simulator for FIRE and retirement planning. This is **not financial advice** — it helps you explore possible outcomes based on your own assumptions.

## Features

- **10,000-scenario Monte Carlo engine** with seeded reproducibility
- **Interactive D3 charts**: fan chart, failure histogram, scenario comparison, sensitivity tornado
- **Scenario presets**: base, conservative, aggressive, custom
- **Landing page** with hero, product explanation, demo chart, pricing, disclaimers
- **Onboarding form** for full financial assumptions
- **Dashboard** with metrics, controls, and export/share (Pro)
- **Supabase** schema with RLS for profiles, plans, results, subscriptions
- **Stripe** checkout/portal placeholders and webhook structure
- **Dark/light mode**

## Tech stack

- Vue 3, Vite, TypeScript
- Pinia, Vue Router
- TailwindCSS v4
- D3.js
- Supabase (auth + database)
- Stripe Billing (subscription placeholders)
- Vitest

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Without Supabase

The app runs fully in demo mode without environment variables. Auth, plan persistence, and sharing require Supabase configuration.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run test` | Run simulation tests |

## Environment variables

Copy `.env.example` to `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_STRIPE_PRO_MONTHLY_PRICE_ID=price_...
VITE_STRIPE_PRO_YEARLY_PRICE_ID=price_...
VITE_STRIPE_API_URL=/api/stripe
```

## Supabase setup

1. Create a Supabase project
2. Run `supabase/schema.sql` in the SQL editor
3. Enable Email auth in Authentication settings
4. Add your site URL to allowed redirect URLs

### Tables

- `profiles` — user profile data
- `plans` — saved financial assumption sets
- `simulation_results` — cached Monte Carlo outputs with optional public share tokens
- `subscriptions` — free/pro tier synced from Stripe

Row Level Security ensures users only access their own data. Public share links use `is_public` + `share_token`.

## Stripe setup (Pro plan)

The MVP includes client-side placeholders. Production requires a backend:

1. Create Stripe products/prices for Pro monthly/yearly
2. Implement checkout session API (`POST /api/stripe/checkout`)
3. Implement customer portal API (`POST /api/stripe/portal`)
4. Deploy webhook handler (see `supabase/functions/stripe-webhook/README.md`)

### Plan tiers

| Feature | Free | Pro |
|---------|------|-----|
| Saved plans | 1 | Unlimited |
| Basic simulation | ✓ | ✓ |
| Scenario comparison | — | ✓ |
| Sensitivity analysis | — | ✓ |
| Chart export (PNG) | — | ✓ |
| Public share links | — | ✓ |

## Simulation assumptions & limitations

### What the model does

- Simulates **annually** from current age to life expectancy
- Draws **random returns** for stocks and bonds from normal distributions
- Uses **fixed cash return** (no volatility on cash)
- Applies **portfolio-weighted return** each year
- Adds **annual contributions** before retirement
- Subtracts **inflation-adjusted retirement expenses** after retirement
- Marks a scenario as **failed** if capital reaches zero or below
- Reports **success probability** and **yearly percentiles** (P10–P90)

### Important limitations

- Returns are modeled as **independent annual draws** — no serial correlation, regime changes, or fat tails
- **Taxes, fees, sequence-of-returns nuance, Social Security, pensions, and healthcare spikes** are not modeled
- **Pre-retirement living expenses** are not subtracted from capital (use contribution to reflect net savings)
- Inflation applies to **retirement expenses only** in this MVP
- Results are **hypothetical** and depend entirely on assumptions you provide
- Past market behavior does not guarantee future results

### Educational positioning

This tool:
- Does **not** recommend specific stocks, ETFs, crypto, or securities
- Does **not** guarantee future returns
- Does **not** provide personalized financial advice

It may say: "In this educational scenario…", "Based on your assumptions…", "Consider consulting a qualified financial professional."

## Project structure

```
src/
  simulation/     # Monte Carlo engine, presets, sensitivity
  components/     # Charts, forms, dashboard, layout
  views/          # Landing, onboarding, dashboard, share, login
  stores/         # Pinia stores
  services/       # Supabase, Stripe
  demo/           # Seed/demo data
supabase/
  schema.sql      # Database schema + RLS
tests/
  simulation/     # Engine unit tests
```

## Future: Plaid integration

Architecture is prepared in `schema.sql` (commented `plaid_connections` table). Planned flow:

1. User connects bank via Plaid Link
2. Backend stores encrypted access token
3. Import balances/transactions to pre-fill capital and expense assumptions
4. User still controls all simulation inputs

## License

MIT — educational use. Not financial advice.
