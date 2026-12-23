import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/sites";
import { stripeConfigured, stripePost } from "@/lib/stripe/server";
import { plans, siteConfig } from "@/lib/config";

/** Crea la sesión de Stripe Checkout para pasar a Pro (mensual o anual). */
export async function POST(request: Request) {
  if (!stripeConfigured)
    return NextResponse.json({ error: "Los pagos aún no están configurados." }, { status: 503 });
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;

  const body = (await request.json().catch(() => null)) as { interval?: string } | null;
  const yearly = body?.interval === "year";
  const amount = Math.round((yearly ? plans.pro.priceYearly : plans.pro.priceMonthly) * 100);

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.plan === "pro")
    return NextResponse.json({ error: "Ya tienes el plan Pro." }, { status: 409 });

  const params: Record<string, string> = {
    mode: "subscription",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(amount),
    "line_items[0][price_data][recurring][interval]": yearly ? "year" : "month",
    "line_items[0][price_data][product_data][name]": "Habi Pro",
    "line_items[0][price_data][product_data][description]":
      "Sin marca de agua, todas las plantillas, formularios y widgets.",
    client_reference_id: user.id,
    "metadata[user_id]": user.id,
    "subscription_data[metadata][user_id]": user.id,
    success_url: `${siteConfig.url}/pro?ok=1`,
    cancel_url: `${siteConfig.url}/pro?cancelado=1`,
    locale: "es",
    allow_promotion_codes: "true",
  };
  if (profile?.stripe_customer_id) params.customer = profile.stripe_customer_id;
  else if (user.email) params.customer_email = user.email;

  const result = await stripePost("checkout/sessions", params);
  if (!result.ok) {
    console.error("Stripe:", result.error);
    return NextResponse.json(
      { error: "El pago no está disponible ahora mismo. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
  return NextResponse.json({ url: result.data.url });
}
