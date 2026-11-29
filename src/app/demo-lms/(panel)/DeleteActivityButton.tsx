"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Yalnızca demo: etkinliği ve LMS'deki sonuçlarını siler (Seviye tarafındaki kayıtlar durur). */
export function DeleteActivityButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function onClick() {
    if (!window.confirm("Bu etkinlik kaldırılsın mı?")) return;
    setBusy(true);
    try {
      await fetch(`/api/demo-lms/activity?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-500 hover:bg-slate-50 hover:text-red-700 disabled:opacity-50"
    >
      Kaldır
    </button>
  );
}
