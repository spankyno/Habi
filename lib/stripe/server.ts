import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stripe por su API REST, sin SDK: menos dependencias que auditar.
 * La clave secreta vive solo en el servidor (nunca NEXT_PUBLIC_).
 * En modo de prueba se usan claves sk_test_… y la tarjeta 4242 4242 4242 4242.
 */

export const stripeSecretKey = process.env.STRIPE_SECRET_KEY ?? "";
export const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
export const habiWebhookSecret = process.env.HABI_WEBHOOK_SECRET ?? "";
export const stripeConfigured = Boolean(stripeSecretKey && stripeWebhookSecret && habiWebhookSecret);

export async function stripePost(
  path: string,
  params: Record<string, string>,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string }> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params).toString(),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !data) {
    // El detalle queda en los registros del servidor, no en el navegador
    console.error("Stripe", path, res.status, (data?.error as { message?: string })?.message);
    return { ok: false, error: "No se pudo conectar con el sistema de pagos." };
  }
  return { ok: true, data };
}

/** Verifica la firma de un webhook de Stripe (esquema t=…,v1=…). */
export function verifyStripeSignature(
  payload: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const i = kv.indexOf("=");
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  );
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
  const given = parts.v1 ?? "";
  if (given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/** Estado de suscripción de Stripe → plan en Habi.
 *  past_due conserva Pro durante el periodo ya pagado/gracia de Stripe;
 *  al cancelarse o impagarse definitivamente, vuelve a Free sin borrar nada. */
export function planFromSubscriptionStatus(status: string): "free" | "pro" {
  return ["active", "trialing", "past_due"].includes(status) ? "pro" : "free";
}
