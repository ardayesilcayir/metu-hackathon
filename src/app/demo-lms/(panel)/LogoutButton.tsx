"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Üstbilgideki çıkış düğmesi: çerezi siler ve giriş sayfasına döner. */
export function LogoutButton({ loginPath }: { loginPath: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/demo-lms/user", { method: "DELETE" });
      router.push(loginPath);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="rounded border border-slate-500 bg-slate-700 px-2.5 py-1 text-sm text-white hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50"
    >
      Çıkış
    </button>
  );
}
