import type { Metadata } from "next";
import { Suspense } from "react";
import { stripeConfigured } from "@/lib/stripe/server";
import { ProPanel } from "@/components/pro-panel";

export const metadata: Metadata = {
  title: "Plan Pro",
  description:
    "Habi Pro: sin marca de agua, todas las plantillas, formularios, mapa, calendario, pagos y embeds.",
  alternates: { canonical: "/pro" },
};

export const dynamic = "force-dynamic";

export default function ProPage() {
  return (
    <Suspense>
      <ProPanel stripeReady={stripeConfigured} />
    </Suspense>
  );
}
