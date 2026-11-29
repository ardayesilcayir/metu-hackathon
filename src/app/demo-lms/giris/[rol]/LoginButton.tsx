"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Hesapla giriş: çerezi yazar ve role uygun panele gider. */
export function LoginButton({ sub, home }: { sub: string; home: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-lms/user", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sub }),
      });
      if (!res.ok) throw new Error(`Sunucu hatası ${res.status}`);
      router.push(home);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <span className="flex items-center gap-2">
      {error && <span className="text-xs text-red-700">{error}</span>}
      <button
        type="button"
        onClick={login}
        disabled={busy}
        className="rounded bg-sky-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-50"
      >
        {busy ? "Giriliyor…" : "Giriş yap"}
      </button>
    </span>
  );
}
