"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Notice, PageTitle } from "@/components/ui";
import type { Intent, Submission } from "@/lib/types";
import { SubmittedState } from "../../_components/SubmittedState";
import { HttpError, api, errorMessage, type MeResponse, type PreviewResponse } from "../../_components/client";

const INTENT_LABEL: Record<Intent, string> = {
  idea: "fikir ve plan",
  verify: "bilgi sorgulama",
  edit: "yazdığını geliştirme",
  write: "hazır metin isteği",
  other: "diğer",
};

export function SubmitFlow({
  kod,
  embedded = false,
  onBack,
}: {
  kod: string;
  /** LMS içinde gömülü: kod kontrolü ve yönlendirme yok; "Taslağa dön" onBack'i çağırır. */
  embedded?: boolean;
  onBack?: () => void;
}) {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await api<MeResponse>("/api/sessions/me");
        if (cancelled) return;
        if (!embedded && r.assignment.code !== kod) {
          router.replace(`/katil?kod=${encodeURIComponent(kod)}`);
          return;
        }
        setMe(r);
        if (r.session.status === "submitted" && r.submission) {
          setSubmission(r.submission);
          return;
        }
        const p = await api<PreviewResponse>("/api/submit", { method: "POST", body: { preview: true, draft: r.session.draft } });
        if (!cancelled) setPreview(p);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof HttpError && (err.status === 401 || err.status === 404)) {
          if (embedded) {
            setLoadError("Oturum bulunamadı. Ödevi yeniden aç.");
            return;
          }
          router.replace(`/katil?kod=${encodeURIComponent(kod)}`);
          return;
        }
        setLoadError(errorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [kod, router, embedded]);

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setSubmitError(null);
    try {
      const r = await api<{ submission: Submission }>("/api/submit", { method: "POST", body: {} });
      setSubmission(r.submission);
    } catch (err) {
      setSubmitError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const backHref = `/odev/${encodeURIComponent(kod)}`;
  const backLink = embedded ? (
    <button type="button" className="btn btn-ghost" onClick={onBack}>
      Taslağa dön
    </button>
  ) : (
    <Link href={backHref} className="btn btn-ghost">
      Taslağa dön
    </Link>
  );

  if (submission) return <SubmittedState submission={submission} nickname={me?.session.nickname} embedded={embedded} />;

  if (loadError) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <Notice tone="warn">{loadError}</Notice>
        <div className="mt-4">{backLink}</div>
      </div>
    );
  }

  if (!me || !preview) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-sm text-ink-3" aria-busy>
        Özet hazırlanıyor…
      </div>
    );
  }

  const s = preview.summary;
  const tooShort = preview.word_count < preview.min_words;
  const intents = (Object.keys(INTENT_LABEL) as Intent[]).filter((k) => s.intents[k] > 0).map((k) => `${s.intents[k]} ${INTENT_LABEL[k]}`);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <PageTitle title="Teslim öncesi özet" lead="Teslimden önce beyanını ve sürecinin özetini gör." />

      <section className="card border-accent/30 p-5 sm:p-6">
        <h2 className="text-[1rem] font-semibold text-ink-3">Etik beyanın</h2>
        <p className="mt-2 border-l-[3px] border-accent pl-4 text-[1.0625rem] leading-relaxed">{preview.declaration}</p>
        <p className="mt-3 text-sm text-ink-3">Bu beyan kayıtlı olaylardan otomatik oluşturuldu; yapay zekâ yazmadı.</p>
      </section>

      <section className="sheet mt-4 p-5">
        <h2 className="text-[1rem] font-semibold">Süreç özeti</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
          <li>Yapay zekâya {s.message_count} mesaj yazdın.</li>
          {intents.length > 0 && <li>Amaçlar: {intents.join(", ")}.</li>}
          <li>Seviye dışı istek sayısı: {s.out_of_level_count}.</li>
          <li>Son metin {s.final_word_count} kelime.</li>
          <li>Taslağını yaklaşık {s.revision_count} kez değiştirdin.</li>
          {s.paste_chars > 0 && <li>Dışarıdan yapıştırılan metin: {s.paste_chars} karakter.</li>}
        </ul>
      </section>

      {tooShort && (
        <div className="mt-4">
          <Notice tone="warn">
            Teslim için en az {preview.min_words} kelime gerekli; şu an {preview.word_count} kelime var.
          </Notice>
        </div>
      )}
      {submitError && (
        <div className="mt-4">
          <Notice tone="warn">{submitError}</Notice>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {backLink}
        <button type="button" className="btn btn-primary" onClick={() => void confirm()} disabled={busy || tooShort}>
          {busy ? "Teslim ediliyor…" : "Onaylıyorum, teslim et"}
        </button>
      </div>
    </div>
  );
}
