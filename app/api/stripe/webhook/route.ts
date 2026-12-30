import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
import {
  habiWebhookSecret,
  planFromSubscriptionStatus,
  stripeWebhookSecret,
  verifyStripeSignature,
} from "@/lib/stripe/server";

/**
 * Webhook de Stripe: única vía que cambia el plan de una cuenta.
 * Firma verificada y escritura mediante RPC con secreto propio
 * (apply_subscription), sin clave service_role de Supabase.
 */

type StripeObject = {
  id?: string;
  customer?: string;
  subscription?: string;
  status?: string;
  current_period_end?: number;
  client_reference_id?: string;
  payment_status?: string;
  metadata?: { user_id?: string };
};

async function applySubscription(args: {
  userId: string;
  plan: "free" | "pro";
  customerId: string | null;
  subscriptionId: string | null;
  status: string;
  periodEnd: number | null;
}) {
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { error } = await supabase.rpc("apply_subscription", {
    p_secret: habiWebhookSecret,
    p_user_id: args.userId,
    p_plan: args.plan,
    p_customer_id: args.customerId,
    p_subscription_id: args.subscriptionId,
    p_status: args.status,
    p_period_end: args.periodEnd ? new Date(args.periodEnd * 1000).toISOString() : null,
  });
  if (error) throw new Error(error.message);
}

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, signature, stripeWebhookSecret))
    return NextResponse.json({ error: "Firma no válida." }, { status: 400 });

  let event: { type?: string; data?: { object?: StripeObject } };
  try {
    event = JSON.parse(payload);
  } catch {
    return NextResponse.json({ error: "JSON no válido." }, { status: 400 });
  }
  const object = event.data?.object ?? {};
  const userId = object.metadata?.user_id ?? object.client_reference_id;

  try {
    switch (event.type) {
      case "checkout.session.completed":
        // Pago aún pendiente: Pro llegará con customer.subscription.updated
        if (userId && object.payment_status !== "unpaid")
          await applySubscription({
            userId,
            plan: "pro",
            customerId: object.customer ?? null,
            subscriptionId: object.subscription ?? null,
            status: "active",
            periodEnd: null,
          });
        break;
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        if (userId)
          await applySubscription({
            userId,
            plan:
              event.type === "customer.subscription.deleted"
                ? "free"
                : planFromSubscriptionStatus(object.status ?? ""),
            customerId: object.customer ?? null,
            subscriptionId: object.id ?? null,
            status: object.status ?? "canceled",
            periodEnd: object.current_period_end ?? null,
          });
        break;
      default:
        break; // otros eventos se confirman sin hacer nada
    }
  } catch {
    // 500: Stripe reintentará el webhook
    return NextResponse.json({ error: "No se pudo aplicar." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
