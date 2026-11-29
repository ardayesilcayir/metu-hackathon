"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LevelBadge, Notice, formatTime } from "@/components/ui";
import { captureEmbedKeyFromUrl } from "@/lib/client-key";
import { LEVELS } from "@/lib/levels";
import { ChatPanel, toChatItems, type ChatItem } from "../_components/ChatPanel";
import { SubmittedState } from "../_components/SubmittedState";
import { SubmitFlow } from "./teslim/SubmitFlow";
import { HttpError, api, countWords, errorMessage, type MeResponse } from "../_components/client";

const MIN_WORDS = 20;
const AUTOSAVE_MS = 1500;

type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved"; at: string } | { kind: "error"; message: string };

export function Workspace({ kod, embedded = false }: { kod: string; embedded?: boolean }) {
  const router = useRouter();
  // Gömülü modda teslim akışı aynı ekranda açılır (iframe içinde yönlendirme yok).
  const [view, setView] = useState<"work" | "submit">("work");
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const [chat, setChat] = useState<ChatItem[]>([]);
  const [chatOpen, setChatOpen] = useState(false);

  const draftRef = useRef("");
  const lastSavedRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPasteRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    // Gömülü modda anahtar URL'den (?key=) alınır; ilk istek Bearer ile gider.
    if (embedded) captureEmbedKeyFromUrl();
    (async () => {
      try {
        const r = await api<MeResponse>("/api/sessions/me");
        if (cancelled) return;
        if (!embedded && r.assignment.code !== kod) {
          router.replace(`/katil?kod=${encodeURIComponent(kod)}`);
          return;
        }
        draftRef.current = r.session.draft;
        lastSavedRef.current = r.session.draft;
        setDraft(r.session.draft);
        setChat(toChatItems(r.events));
        setMe(r);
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

  const inflightRef = useRef<Promise<void> | null>(null);

  const flush = useCallback((): Promise<void> => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // Aynı anda ikinci istek başlatma (blur + tıklama); süren isteğe katıl.
    if (inflightRef.current) return inflightRef.current;
    const current = draftRef.current;
    const pasteChars = pendingPasteRef.current;
    if (current === lastSavedRef.current && pasteChars === 0) return Promise.resolve();
    pendingPasteRef.current = 0;
    setSave({ kind: "saving" });
    const run = (async () => {
      try {
        const body: { draft: string; paste_chars?: number } = { draft: current };
        if (pasteChars > 0) body.paste_chars = pasteChars;
        const r = await api<{ saved_at: string }>("/api/draft", { method: "POST", body });
        lastSavedRef.current = current;
        setSave({ kind: "saved", at: r.saved_at });
      } catch (err) {
        pendingPasteRef.current += pasteChars;
        setSave({ kind: "error", message: errorMessage(err) });
      } finally {
        inflightRef.current = null;
      }
    })();
    inflightRef.current = run;
    return run;
  }, []);

  const [leaving, setLeaving] = useState(false);
  async function goToSubmit() {
    setLeaving(true);
    await flush();
    // Kaydetme başarısızsa yine de gidilebilir; teslim sayfası güncel taslağı sunucudan okur.
    if (embedded) {
      setLeaving(false);
      setView("submit");
      return;
    }
    router.push(`/odev/${encodeURIComponent(kod)}/teslim`);
  }

  const schedule = useCallback(
    (ms: number) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => void flush(), ms);
    },
    [flush],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function onDraftChange(value: string) {
    draftRef.current = value;
    setDraft(value);
    schedule(AUTOSAVE_MS);
  }

  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = e.clipboardData.getData("text");
    if (!pasted) return;
    pendingPasteRef.current += pasted.length;
    // Değer textarea'ya işlendikten sonra sayıyı taslakla birlikte gönder.
    schedule(50);
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <Notice tone="warn">{loadError}</Notice>
        {!embedded && (
          <p className="mt-4 text-sm">
            <Link href={`/katil?kod=${encodeURIComponent(kod)}`} className="underline">
              Katılım sayfasına dön
            </Link>
          </p>
        )}
      </div>
    );
  }

  if (!me) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-ink-3" aria-busy>
        Ödev yükleniyor…
      </div>
    );
  }

  if (me.session.status === "submitted" && me.submission) {
    return <SubmittedState submission={me.submission} nickname={me.session.nickname} embedded={embedded} />;
  }

  if (embedded && view === "submit") {
    return <SubmitFlow kod={kod} embedded onBack={() => setView("work")} />;
  }

  const { assignment, session } = me;
  const level = assignment.level;
  const aiEnabled = level !== 1;
  const words = countWords(draft);
  const canSubmit = words >= MIN_WORDS;

  const chatPanel = aiEnabled ? <ChatPanel items={chat} onItems={setChat} getDraft={() => draftRef.current} /> : null;
  const chatOverlay = aiEnabled ? (
    <ChatPanel items={chat} onItems={setChat} getDraft={() => draftRef.current} onClose={() => setChatOpen(false)} />
  ) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:py-6">
      {/* Üst şerit */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <LevelBadge level={level} />
          <p className="mt-1.5 max-w-prose text-sm text-ink-2">{LEVELS[level].studentHint}</p>
        </div>
        <span className="text-sm text-ink-3">Rumuz: {session.nickname}</span>
      </div>

      <details className="sheet mt-4 px-4 py-3">
        <summary className="cursor-pointer font-semibold">Ödev metni</summary>
        <p className="mt-2 whitespace-pre-wrap text-ink-2">{assignment.body}</p>
      </details>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        {/* Taslak: ana yüzey */}
        <section aria-labelledby="draft-title">
          <div className="flex items-baseline justify-between gap-3">
            <label id="draft-title" htmlFor="draft" className="display text-[1.25rem] font-semibold">
              Taslağın
            </label>
            <span className="text-sm text-ink-3" aria-live="polite">
              {save.kind === "saving" && "Kaydediliyor…"}
              {save.kind === "saved" && `Kaydedildi ${formatTime(save.at)}`}
              {save.kind === "error" && <span className="text-warn">Kaydedilemedi</span>}
            </span>
          </div>
          <textarea
            id="draft"
            className="field mt-2 min-h-[50vh]! w-full resize-y p-4! text-[1.0625rem] leading-relaxed lg:min-h-[60vh]!"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onPaste={onPaste}
            onBlur={() => void flush()}
            placeholder="Buraya yaz."
            spellCheck
          />
          {save.kind === "error" && (
            <div className="mt-2">
              <Notice tone="warn">
                {save.message}{" "}
                <button type="button" className="underline" onClick={() => void flush()}>
                  Tekrar dene
                </button>
              </Notice>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-ink-2">
              <span className="font-semibold">{words} kelime</span>
              {!canSubmit && <span className="text-ink-3"> · Teslim için en az {MIN_WORDS} kelime</span>}
            </div>
            <div className="flex items-center gap-2">
              {aiEnabled && (
                <button type="button" className="btn btn-secondary lg:hidden!" onClick={() => setChatOpen(true)}>
                  Yapay zekâdan yardım al
                </button>
              )}
              <button type="button" className="btn btn-primary" disabled={!canSubmit || leaving} onClick={() => void goToSubmit()}>
                {leaving ? "Kaydediliyor…" : "Teslime geç"}
              </button>
            </div>
          </div>
          {!aiEnabled && <p className="mt-4 text-sm text-ink-3">Bu ödevde yapay zekâ yardımı kapalı.</p>}
        </section>

        {/* AI paneli: masaüstünde ikinci kolon. Mobil katman açıkken basılmaz; aynı kimlikler (chat-input) çiftlenmesin. */}
        {aiEnabled && !chatOpen && (
          <aside className="card hidden h-[calc(100dvh-9rem)] max-h-[720px] min-h-[420px] overflow-hidden border-accent/20 lg:sticky lg:top-4 lg:block">
            {chatPanel}
          </aside>
        )}
      </div>

      {/* AI paneli: mobilde tam ekran katman */}
      {aiEnabled && chatOpen && (
        <div className="fixed inset-0 z-40 flex flex-col bg-surface lg:hidden" role="dialog" aria-modal="true" aria-label="Yapay zekâ yardımı">
          {chatOverlay}
        </div>
      )}
    </div>
  );
}
