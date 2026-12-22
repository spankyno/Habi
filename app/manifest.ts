import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Habi — Creador de páginas sin código",
    short_name: "Habi",
    description: "Tu página, en una tarde. Sin código.",
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#faf7f1",
    theme_color: "#a63d22",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
