import { Suspense } from "react";
import type { Metadata } from "next";
import { EmbedError } from "./EmbedError";

export const metadata: Metadata = { title: "Hata" };

export default function EmbedErrorPage() {
  return (
    <Suspense fallback={null}>
      <EmbedError />
    </Suspense>
  );
}
