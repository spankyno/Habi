import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/sites";
import { stripeConfigured, stripePost } from "@/lib/stripe/server";
import { siteConfig } from "@/lib/config";

/** Portal de cliente de Stripe: cambiar tarjeta, facturas y cancelar.
 *  Al cancelar no se borra nada; el webhook devuelve la cuenta a Free
 *  al terminar el periodo pagado. */
export async function POST() {
  if (!stripeConfigured)
    return NextResponse.json({ error: "Los pagos aún no están configurados." }, { status: 503 });
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.stripe_customer_id)
    return NextResponse.json(
      { error: "Aún no hay suscripción que gestionar." },
      { status: 409 },
    );

  const result = await stripePost("billing_portal/sessions", {
    customer: profile.stripe_customer_id,
    return_url: `${siteConfig.url}/pro`,
    locale: "es",
  });
  if (!result.ok) {
    console.error("Stripe:", result.error);
    return NextResponse.json(
      { error: "El pago no está disponible ahora mismo. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
  return NextResponse.json({ url: result.data.url });
}
