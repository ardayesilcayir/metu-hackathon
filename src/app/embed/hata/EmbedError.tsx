"use client";

import { useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";

export function EmbedError() {
  const params = useSearchParams();
  const message = params.get("m")?.trim() || "Ödev açılamadı.";
  return (
    <div className="mx-auto max-w-md py-6">
      <Notice tone="warn">{message}</Notice>
      <p className="mt-3 text-sm text-ink-2">Ödevi yeniden açmayı dene.</p>
    </div>
  );
}
