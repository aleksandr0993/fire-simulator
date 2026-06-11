/**
 * Stripe Billing via Supabase Edge Functions.
 */

export const STRIPE_PRICES = {
  pro_monthly: import.meta.env.VITE_STRIPE_PRO_MONTHLY_PRICE_ID ?? 'price_pro_monthly_placeholder',
  pro_yearly: import.meta.env.VITE_STRIPE_PRO_YEARLY_PRICE_ID ?? 'price_pro_yearly_placeholder',
} as const

function getFunctionsBaseUrl(): string {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  if (supabaseUrl) {
    return `${supabaseUrl}/functions/v1`
  }
  return import.meta.env.VITE_STRIPE_API_URL ?? ''
}

function getAuthHeaders(accessToken: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
    apikey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  }
}

export async function createCheckoutSession(accessToken: string, priceId: string): Promise<string> {
  const baseUrl = getFunctionsBaseUrl()
  if (!baseUrl) {
    throw new Error('Supabase URL not configured')
  }

  const response = await fetch(`${baseUrl}/stripe-checkout`, {
    method: 'POST',
    headers: getAuthHeaders(accessToken),
    body: JSON.stringify({ priceId }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({})) as { error?: string }
    throw new Error(err.error ?? 'Checkout session creation failed')
  }

  const data = await response.json() as { url: string }
  return data.url
}

export async function createCustomerPortalSession(accessToken: string): Promise<string> {
  const baseUrl = getFunctionsBaseUrl()
  if (!baseUrl) {
    throw new Error('Supabase URL not configured')
  }

  const response = await fetch(`${baseUrl}/stripe-portal`, {
    method: 'POST',
    headers: getAuthHeaders(accessToken),
    body: JSON.stringify({}),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({})) as { error?: string }
    throw new Error(err.error ?? 'Portal session creation failed')
  }

  const data = await response.json() as { url: string }
  return data.url
}

export const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.payment_failed',
] as const

export async function redirectToCheckout(accessToken: string, priceId: string): Promise<void> {
  const url = await createCheckoutSession(accessToken, priceId)
  window.location.href = url
}

export async function redirectToCustomerPortal(accessToken: string): Promise<void> {
  const url = await createCustomerPortalSession(accessToken)
  window.location.href = url
}
