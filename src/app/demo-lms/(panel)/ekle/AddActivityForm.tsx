"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AddActivityForm({ defaultTitle, defaultBody }: { defaultTitle: string; defaultBody: string }) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [body, setBody] = useState(defaultBody);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-lms/activity", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      const data = (await res.json().catch(() => ({}))) as { activity?: { resource_link_id: string }; error?: string };
      if (!res.ok || !data.activity) throw new Error(data.error ?? `Sunucu hatası ${res.status}`);
      router.push(`/demo-lms/ekle/${data.activity.resource_link_id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded border border-slate-300 bg-white px-5 py-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-800">
          Etkinlik başlığı
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          minLength={3}
          maxLength={200}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="body" className="block text-sm font-medium text-slate-800">
          Ödev açıklaması
        </label>
        <textarea
          id="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          minLength={10}
          rows={5}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-500">Bu metin Seviye&apos;ye ödev metni olarak gönderilir.</p>
      </div>
      {error && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-50"
        >
          {busy ? "Oluşturuluyor…" : "Devam: Seviye ayarı"}
        </button>
      </div>
    </form>
  );
}
