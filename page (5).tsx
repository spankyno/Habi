import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "@/components/editor/editor";

export const metadata: Metadata = {
  title: "Editor",
  description: "Editor de Habi: crea tu página de una sola hoja sin código y sin registro.",
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}
