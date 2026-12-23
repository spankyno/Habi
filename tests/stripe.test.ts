import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { planFromSubscriptionStatus, verifyStripeSignature } from "@/lib/stripe/server";
import { templates } from "@/lib/templates";
import {
  createBlock,
  embedUrl,
  isStripePaymentLink,
  mapEmbedUrl,
  parseSiteDocument,
  templateToDocument,
} from "@/lib/site-schema";
import { checkPublish } from "@/lib/publish-rules";

describe("webhook de Stripe", () => {
  const secret = "whsec_prueba";
  const payload = JSON.stringify({ type: "checkout.session.completed" });
  const now = 1_800_000_000;
  const sign = (t: number, body = payload, key = secret) =>
    `t=${t},v1=${createHmac("sha256", key).update(`${t}.${body}`).digest("hex")}`;

  it("acepta una firma válida y rechaza manipulaciones", () => {
    expect(verifyStripeSignature(payload, sign(now), secret, 300, now)).toBe(true);
    expect(verifyStripeSignature(payload + " ", sign(now), secret, 300, now)).toBe(false);
    expect(verifyStripeSignature(payload, sign(now, payload, "otro"), secret, 300, now)).toBe(false);
    expect(verifyStripeSignature(payload, null, secret, 300, now)).toBe(false);
  });

  it("rechaza firmas viejas (replay)", () => {
    expect(verifyStripeSignature(payload, sign(now - 3600), secret, 300, now)).toBe(false);
  });

  it("mapea estados de suscripción a plan", () => {
    expect(planFromSubscriptionStatus("active")).toBe("pro");
    expect(planFromSubscriptionStatus("trialing")).toBe("pro");
    expect(planFromSubscriptionStatus("past_due")).toBe("pro");
    expect(planFromSubscriptionStatus("canceled")).toBe("free");
    expect(planFromSubscriptionStatus("unpaid")).toBe("free");
    expect(planFromSubscriptionStatus("incomplete_expired")).toBe("free");
  });
});

describe("bloques Pro", () => {
  it("en Free no se publican; en Pro sí", () => {
    const doc = templateToDocument(templates[0], "Mi taller");
    doc.blocks.push(createBlock("formulario"));
    const check = checkPublish(doc, "free");
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.needsPro).toBe(true);
    expect(checkPublish(doc, "pro").ok).toBe(true);
  });

  it("los bloques Pro nuevos son válidos en el esquema", () => {
    const doc = templateToDocument(templates[0]);
    doc.blocks.push(
      createBlock("formulario"),
      createBlock("mapa"),
      createBlock("calendario"),
      createBlock("pago"),
      createBlock("embed"),
    );
    expect(parseSiteDocument(doc).success).toBe(true);
  });

  it("embed solo lista blanca https", () => {
    expect(embedUrl("https://open.spotify.com/embed/track/123")).toContain("spotify");
    expect(embedUrl("https://calendar.google.com/calendar/embed?src=x")).toContain("calendar");
    expect(embedUrl("https://evil.example/embed")).toBeNull();
    expect(embedUrl("http://open.spotify.com/embed/track/123")).toBeNull();
    expect(embedUrl("javascript:alert(1)")).toBeNull();
  });

  it("mapa y pago validan su origen", () => {
    expect(mapEmbedUrl(42.34, -3.7)).toContain("openstreetmap.org/export/embed.html");
    expect(mapEmbedUrl(null, -3.7)).toBeNull();
    expect(isStripePaymentLink("https://buy.stripe.com/test_123")).toBe(true);
    expect(isStripePaymentLink("https://evil.example/buy.stripe.com")).toBe(false);
  });
});
