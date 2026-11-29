"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type State =
  | { status: "waiting" }
  | { status: "saving" }
  | { status: "done"; level: number | null }
  | { status: "error"; message: string };

/**
 * Gömülü Seviye ayar ekranından gelen `seviye:setup` mesajını dinler,
 * etkinliği LMS deposunda "eklendi" yapar ve onayı gösterir.
 */
export function SetupListener({ appOrigin, activityId }: { appOrigin: string; activityId: string }) {
  const [state, setState] = useState<State>({ status: "waiting" });

  useEffect(() => {
    async function onMessage(ev: MessageEvent) {
      if (ev.origin !== appOrigin) return;
      const data = ev.data as { type?: unknown; level?: unknown } | null;
      if (!data || data.type !== "seviye:setup") return;
      const lvl = Number(data.level);
      const level = Number.isInteger(lvl) && lvl >= 1 && lvl <= 5 ? lvl : null;
      setState({ status: "saving" });
      try {
        const res = await fetch("/api/demo-lms/activity", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: activityId, added: true, level }),
        });
        if (!res.ok) throw new Error(`Sunucu hatası ${res.status}`);
        setState({ status: "done", level });
      } catch (err) {
        setState({ status: "error", message: (err as Error).message });
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [appOrigin, activityId]);

  if (state.status === "waiting") return null;
  if (state.status === "saving") return <p className="text-sm text-slate-600">Etkinlik kaydediliyor…</p>;
  if (state.status === "error")
    return (
      <p role="alert" className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
        Etkinlik eklenemedi: {state.message}
      </p>
    );
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
    >
      <span className="font-medium">Etkinlik eklendi{state.level != null ? ` (Seviye ${state.level})` : ""}.</span>
      <Link href="/demo-lms" className="text-sky-700 underline">
        Ders sayfasına dön
      </Link>
    </div>
  );
}
