import type { Metadata } from "next";
import { Envios } from "@/components/envios";

export const metadata: Metadata = {
  title: "Envíos",
  robots: { index: false, follow: false },
};

export default function EnviosPage() {
  return <Envios />;
}
