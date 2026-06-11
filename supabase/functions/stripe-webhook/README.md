# Stripe Webhook Handler

**URL:** `https://kbprancbpnpahngeduda.supabase.co/functions/v1/stripe-webhook`

## Supabase secrets (Dashboard → Edge Functions → Secrets)

```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` предоставляются автоматически.

## Stripe Dashboard → Webhooks

Подпишитесь на события:

- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

## Checkout & Portal

- Checkout: `https://kbprancbpnpahngeduda.supabase.co/functions/v1/stripe-checkout`
- Portal: `https://kbprancbpnpahngeduda.supabase.co/functions/v1/stripe-portal`
