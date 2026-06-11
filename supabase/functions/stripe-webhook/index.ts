import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@17.7.0?target=deno'

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

function mapStripeStatus(status: string): string {
  if (status === 'canceled') return 'cancelled'
  if (status === 'active' || status === 'cancelled' || status === 'past_due' || status === 'trialing') {
    return status
  }
  return 'past_due'
}

async function updateSubscription(
  userId: string,
  updates: {
    plan_tier?: string
    status?: string
    stripe_subscription_id?: string | null
    stripe_customer_id?: string
    current_period_end?: string | null
  },
) {
  const serviceClient = createClient(supabaseUrl, serviceRoleKey)
  await serviceClient.from('subscriptions').update(updates).eq('user_id', userId)
}

async function resolveUserId(
  stripe: Stripe,
  metadata: Stripe.Metadata | null,
  customerId?: string | Stripe.Customer | Stripe.DeletedCustomer | null,
): Promise<string | null> {
  if (metadata?.supabase_user_id) {
    return metadata.supabase_user_id
  }

  if (customerId && typeof customerId === 'string') {
    const customer = await stripe.customers.retrieve(customerId)
    if (!customer.deleted && customer.metadata?.supabase_user_id) {
      return customer.metadata.supabase_user_id
    }
  }

  return null
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  if (!stripeSecret || !webhookSecret) {
    return new Response('Stripe webhook not configured', { status: 500 })
  }

  const stripe = new Stripe(stripeSecret, { apiVersion: '2024-12-18.acacia' })
  const signature = req.headers.get('stripe-signature')
  if (!signature) {
    return new Response('Missing signature', { status: 400 })
  }

  const body = await req.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid signature'
    return new Response(`Webhook error: ${message}`, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = await resolveUserId(stripe, session.metadata, session.customer)
      if (userId && session.subscription) {
        const sub = await stripe.subscriptions.retrieve(session.subscription as string)
        await updateSubscription(userId, {
          plan_tier: 'pro',
          status: mapStripeStatus(sub.status),
          stripe_subscription_id: sub.id,
          stripe_customer_id: session.customer as string,
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
        })
      }
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const userId = await resolveUserId(stripe, sub.metadata, sub.customer)
      if (userId) {
        const isPro = sub.status === 'active' || sub.status === 'trialing'
        await updateSubscription(userId, {
          plan_tier: isPro ? 'pro' : 'free',
          status: mapStripeStatus(sub.status),
          stripe_subscription_id: sub.id,
          stripe_customer_id: sub.customer as string,
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
        })
      }
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const userId = await resolveUserId(stripe, sub.metadata, sub.customer)
      if (userId) {
        await updateSubscription(userId, {
          plan_tier: 'free',
          status: 'cancelled',
          stripe_subscription_id: null,
          current_period_end: null,
        })
      }
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      const userId = await resolveUserId(stripe, invoice.metadata, invoice.customer)
      if (userId) {
        await updateSubscription(userId, { status: 'past_due' })
      }
      break
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
