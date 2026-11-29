"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";
import { api, errorMessage } from "../odev/_components/client";

const RECORDED = [
  "Yapay zekâya yazdığın mesajlar ve amaçları",
  "Taslağının ilk ve son hâli ve kaç kez değiştiği",
  "Dışarıdan yapıştırılan metnin yalnızca karakter sayısı",
];

const NOT_RECORDED = ["Kişisel bilgi içeren mesajlar saklanmaz", "Gerçek ad, e-posta, okul istenmez"];

export function JoinForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [code, setCode] = useState(() => (params.get("kod") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
  const [nickname, setNickname] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ assignment: { code: string } }>("/api/sessions", {
        method: "POST",
        body: { code, nickname: nickname.trim(), consent: true },
      });
      router.push(`/odev/${r.assignment.code}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6" noValidate>
      <div className="grid gap-4">
        <div>
          <label htmlFor="code" className="block text-sm font-semibold">
            Sınıf kodu
          </label>
          <input
            id="code"
            className="field code mt-1 text-lg uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={6}
            placeholder="ABC123"
            required
          />
          <p className="mt-1 text-sm text-ink-3">Öğretmeninin verdiği 6 karakterlik kod.</p>
        </div>

        <div>
          <label htmlFor="nickname" className="block text-sm font-semibold">
            Rumuz
          </label>
          <input
            id="nickname"
            className="field mt-1"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            autoComplete="off"
            maxLength={40}
            placeholder="Örn. Mavi-07"
            required
          />
          <p className="mt-1 text-sm text-ink-3">Gerçek adını yazma.</p>
        </div>

        <section className="sheet p-4" aria-labelledby="recorded-title">
          <h2 id="recorded-title" className="text-sm font-semibold">
            Neler kaydedilir?
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
            {RECORDED.map((t) => (
              <li key={t}>{t}</li>
            ))}
            {NOT_RECORDED.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-accent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>Okudum, anladım.</span>
          </label>
        </section>

        {error && <Notice tone="warn">{error}</Notice>}

        <button type="submit" className="btn btn-primary w-full" disabled={!consent || busy}>
          {busy ? "Katılınıyor…" : "Ödeve katıl"}
        </button>
      </div>
    </form>
  );
}
