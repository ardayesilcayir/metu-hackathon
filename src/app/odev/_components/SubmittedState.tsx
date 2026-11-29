"use client";

import { useState } from "react";
import Link from "next/link";
import { Notice, formatDate } from "@/components/ui";
import type { Submission } from "@/lib/types";
import { api, errorMessage } from "./client";

const MAX_OBJECTION = 500;

/** Teslim sonrası durum: beyan + itiraz notu. Beyan silinmez. */
export function SubmittedState({
  submission: initial,
  nickname,
  embedded = false,
}: {
  submission: Submission;
  nickname?: string;
  /** LMS içinde gömülü: ana sayfa bağlantısı yok, LMS iletim durumu gösterilir. */
  embedded?: boolean;
}) {
  const [submission, setSubmission] = useState(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addObjection(e: React.FormEvent) {
    e.preventDefault();
    const objection = text.trim();
    if (!objection || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ submission: Submission }>("/api/objection", { method: "POST", body: { objection } });
      setSubmission(r.submission);
      setText("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-[1.75rem] sm:text-[2.25rem]">Teslim edildi</h1>
        <p className="mt-1 text-ink-2">
          {nickname ? `${nickname}, ` : ""}ödevin {formatDate(submission.submitted_at)} tarihinde teslim edildi.
        </p>
      </div>

      {embedded && submission.lms_outcome_status === "sent" && (
        <div className="mb-4">
          <Notice tone="ok">Teslimin öğretmene iletildi.</Notice>
        </div>
      )}
      {embedded && submission.lms_outcome_status === "failed" && (
        <div className="mb-4">
          <Notice>Teslim iletilemedi; öğretmenin panelden yeniden gönderebilir.</Notice>
        </div>
      )}

      <section className="card border-accent/30 p-5 sm:p-6">
        <h2 className="text-[1rem] font-semibold text-ink-3">Etik beyanın</h2>
        <p className="mt-2 border-l-[3px] border-accent pl-4 text-[1.0625rem] leading-relaxed">{submission.declaration}</p>
        <p className="mt-3 text-sm text-ink-3">Bu beyan kayıtlı olaylardan otomatik oluşturuldu; yapay zekâ yazmadı.</p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-[1rem] font-semibold">Bu özet seni doğru anlatmıyor mu?</h2>
        {submission.objection ? (
          <div className="mt-3">
            <p className="sheet whitespace-pre-wrap px-3 py-2">{submission.objection}</p>
            <p className="mt-2 text-sm text-ink-2">Notun öğretmene beyanla birlikte gösterilecek.</p>
          </div>
        ) : (
          <form onSubmit={addObjection} className="mt-3">
            <label htmlFor="objection" className="text-sm text-ink-2">
              Kendi cümlelerinle kısa bir not ekleyebilirsin. Beyan silinmez; notun onun yanında görünür.
            </label>
            <textarea
              id="objection"
              className="field mt-2 min-h-28! resize-y"
              maxLength={MAX_OBJECTION}
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={busy}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-ink-3">
                {text.length}/{MAX_OBJECTION}
              </span>
              <button type="submit" className="btn btn-secondary" disabled={busy || !text.trim()}>
                {busy ? "Ekleniyor…" : "Notumu ekle"}
              </button>
            </div>
            {error && (
              <div className="mt-3">
                <Notice tone="warn">{error}</Notice>
              </div>
            )}
          </form>
        )}
      </section>

      <details className="sheet mt-4 p-5">
        <summary className="cursor-pointer font-semibold">Teslim ettiğin metin</summary>
        <p className="mt-3 whitespace-pre-wrap leading-relaxed">{submission.final_draft}</p>
      </details>

      {!embedded && (
        <p className="mt-6 text-sm text-ink-3">
          <Link href="/" className="underline">
            Ana sayfaya dön
          </Link>
        </p>
      )}
    </div>
  );
}
