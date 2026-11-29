"use client";

import { useEffect, useState } from "react";
import { LevelBadge, Notice } from "@/components/ui";
import { captureEmbedKeyFromUrl } from "@/lib/client-key";
import type { Assignment, Level } from "@/lib/types";
import { LevelPicker } from "@/app/ogretmen/_components/LevelPicker";
import { api, errorMessage } from "@/app/odev/_components/client";

interface SetupResponse {
  launch: { resource_title: string; resource_body?: string; custom: { seviye_level?: Level } };
  assignment: Assignment | null;
}

const MIN_BODY = 10;

/** Öğretmen LMS'de etkinliği eklerken seviyeyi seçer. Bearer anahtar ile çalışır. */
export function EmbedSetup() {
  const [setup, setSetup] = useState<SetupResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Assignment | null>(null);

  useEffect(() => {
    captureEmbedKeyFromUrl();
    let cancelled = false;
    (async () => {
      try {
        const r = await api<SetupResponse>("/api/lms/setup");
        if (cancelled) return;
        setSetup(r);
        setLevel(r.assignment?.level ?? r.launch.custom.seviye_level ?? null);
        setBody(r.assignment?.body ?? r.launch.resource_body ?? "");
      } catch (err) {
        if (!cancelled) setLoadError(errorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const existing = Boolean(setup?.assignment);
  const bodyTrim = body.trim();
  const bodyOk = bodyTrim.length === 0 || bodyTrim.length >= MIN_BODY;
  const canSubmit = level !== null && bodyOk && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || level === null) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ assignment: Assignment }>("/api/lms/setup", { method: "POST", body: { level, body: bodyTrim } });
      setSaved(r.assignment);
      try {
        window.parent?.postMessage({ type: "seviye:setup", level, assignment_id: r.assignment.id }, "*");
      } catch {
        // Üst pencere yoksa veya erişilemiyorsa sorun değil.
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-md py-6">
        <Notice tone="warn">{loadError}</Notice>
        <p className="mt-3 text-sm text-ink-2">Ödevi yeniden açmayı dene.</p>
      </div>
    );
  }

  if (!setup) {
    return (
      <p className="py-6 text-sm text-ink-3" aria-busy>
        Yükleniyor…
      </p>
    );
  }

  if (saved) {
    return (
      <div className="card mx-auto max-w-2xl p-5 sm:p-6">
        <h1 className="text-[1.35rem]">Seviye {saved.level} kaydedildi.</h1>
        <p className="mt-1 text-ink-2">Öğrenciler ödevi açabilir.</p>
        <div className="mt-4">
          <LevelBadge level={saved.level} />
        </div>
        <div className="mt-6">
          <button type="button" className="btn btn-secondary" onClick={() => setSaved(null)}>
            Seviyeyi değiştir
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto grid max-w-2xl gap-6" noValidate>
      <div>
        <div className="text-xs text-ink-3">Etkinlik</div>
        <h1 className="text-[1.35rem]">{setup.launch.resource_title}</h1>
        <p className="mt-1 text-sm text-ink-2">Bu etkinlikte yapay zekânın öğrenciye ne kadar yardım edeceğini seç.</p>
      </div>

      <LevelPicker value={level} onChange={setLevel} />

      <div>
        <label htmlFor="body" className="block font-semibold">
          Ödev metni <span className="font-normal text-ink-3">(isteğe bağlı)</span>
        </label>
        <p className="mt-0.5 text-sm text-ink-3">Öğrencinin göreceği yönerge. Boş bırakılırsa etkinlikteki açıklama kullanılır.</p>
        <textarea
          id="body"
          name="body"
          className="field mt-2 min-h-28"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={5000}
          placeholder="Örn. Okulda cep telefonu kullanımı serbest olmalı mı? 150–200 kelimelik bir görüş yazısı yaz."
        />
        {!bodyOk && <p className="mt-1 text-sm text-warn">Ödev metni en az {MIN_BODY} karakter olmalı.</p>}
      </div>

      {error && <Notice tone="warn">{error}</Notice>}

      <div>
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          {busy ? "Kaydediliyor…" : existing ? "Seviyeyi güncelle" : "Seviyeyi kaydet"}
        </button>
      </div>
    </form>
  );
}
