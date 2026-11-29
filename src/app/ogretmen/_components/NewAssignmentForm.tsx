"use client";

import Link from "next/link";
import { useState } from "react";
import { LevelBadge } from "@/components/ui";
import { authHeaders } from "@/lib/client-key";
import type { Assignment, Level } from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { LevelPicker } from "./LevelPicker";

const MIN_BODY = 10;

export function NewAssignmentForm() {
  const [body, setBody] = useState("");
  const [level, setLevel] = useState<Level | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Assignment | null>(null);

  const canSubmit = body.trim().length >= MIN_BODY && level !== null && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || level === null) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        credentials: "same-origin",
        headers: authHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ body: body.trim(), level }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<Assignment> & { error?: string };
      if (!res.ok || !data.id) {
        setError(data.error ?? "Ödev açılamadı. Lütfen tekrar dene.");
        return;
      }
      setCreated(data as Assignment);
    } catch {
      setError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const joinLink = `${origin}/katil?kod=${created.code ?? ""}`;
    return (
      <div className="card max-w-2xl p-6 sm:p-8">
        <h2 className="text-[1.5rem]">Ödev açıldı</h2>
        <p className="mt-1 text-ink-2">Öğrenciler bu kodla veya bağlantıyla katılabilir.</p>

        <div className="sheet mt-6 px-5 py-4">
          <div className="text-sm text-ink-3">Sınıf kodu</div>
          <div className="code mt-1 text-4xl text-accent sm:text-5xl">{created.code}</div>
        </div>

        <div className="mt-5">
          <div className="text-sm text-ink-3">Katılım bağlantısı</div>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="field min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-sm">{joinLink}</code>
            <CopyButton text={joinLink} className="shrink-0" />
          </div>
        </div>

        <div className="mt-4">
          <LevelBadge level={created.level} />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={`/ogretmen/odev/${created.id}`} className="btn btn-primary">
            Sınıf ekranına git
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setCreated(null);
              setBody("");
              setLevel(null);
            }}
          >
            Yeni ödev
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card grid max-w-3xl gap-8 p-5 sm:p-7" noValidate>
      <div>
        <label htmlFor="body" className="block font-semibold">
          Ödev metni
        </label>
        <p className="mt-0.5 text-sm text-ink-3">Öğrencinin göreceği ödev yönergesi. En az {MIN_BODY} karakter.</p>
        <textarea
          id="body"
          name="body"
          className="field mt-2 min-h-36"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={5000}
          required
          placeholder="Örn. Okulda cep telefonu kullanımı serbest olmalı mı? 150–200 kelimelik bir görüş yazısı yaz."
        />
      </div>

      <LevelPicker value={level} onChange={setLevel} />

      {error && (
        <div role="alert" className="notice border-warn/25 bg-warn-soft text-warn">
          {error}
        </div>
      )}

      <div>
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          {busy ? "Açılıyor…" : "Ödevi aç"}
        </button>
      </div>
    </form>
  );
}
