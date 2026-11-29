"use client";

import { useState } from "react";

export function CopyButton({
  text,
  label = "Kopyala",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" onClick={copy} className={`btn btn-secondary ${className}`} aria-live="polite">
      {state === "done" ? "Kopyalandı" : state === "fail" ? "Kopyalanamadı" : label}
    </button>
  );
}
