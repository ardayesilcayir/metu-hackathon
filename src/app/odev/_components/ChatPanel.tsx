"use client";

import { useEffect, useRef, useState } from "react";
import { Notice, formatTime } from "@/components/ui";
import type { Event } from "@/lib/types";
import { api, errorMessage, type ChatResponse } from "./client";

export interface ChatItem {
  id: string;
  role: "msg" | "ai";
  content: string;
  out_of_level: boolean;
  created_at: string;
}

export function toChatItems(events: Event[]): ChatItem[] {
  return events
    .filter((e) => e.type === "msg" || e.type === "ai")
    .map((e) => ({ id: e.id, role: e.type as "msg" | "ai", content: e.content, out_of_level: e.out_of_level, created_at: e.created_at }));
}

const OUT_OF_LEVEL_LINE = "Bu istek seçilen seviyenin dışında; AI izin verilen şekilde yardım etti.";

/**
 * Yapay zekâ sohbet paneli. Taslağı her mesajla birlikte gönderir.
 * Kişisel bilgi uyarısı (source=pii) geçmişe eklenmez; kaydedilmedi.
 */
export function ChatPanel({
  items,
  onItems,
  getDraft,
  onClose,
}: {
  items: ChatItem[];
  onItems: (next: ChatItem[]) => void;
  getDraft: () => string;
  onClose?: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length, warning, busy]);

  async function send() {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setError(null);
    setWarning(null);
    try {
      const r = await api<ChatResponse>("/api/chat", { method: "POST", body: { message, draft: getDraft() } });
      if (r.source === "pii" || r.stored === false) {
        setWarning(r.reply);
        return;
      }
      const now = new Date().toISOString();
      onItems([
        ...items,
        { id: `${now}-m`, role: "msg", content: message, out_of_level: r.out_of_level, created_at: now },
        { id: `${now}-a`, role: "ai", content: r.reply, out_of_level: r.out_of_level, created_at: now },
      ]);
      setText("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Yapay zekâ yardımı">
      <div className="flex items-center justify-between border-b border-line bg-ai px-4 py-3">
        <h2 className="text-[1rem] font-semibold text-ai-ink">Yapay zekâ yardımı</h2>
        {onClose && (
          <button type="button" className="btn btn-ghost px-2 text-sm" onClick={onClose}>
            Kapat
          </button>
        )}
      </div>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-3" aria-live="polite">
        {items.length === 0 && !warning && (
          <p className="text-sm text-ink-3">
            Sorunu yaz. Yapay zekâ bu ödevin seviyesine göre yardım eder; seviye dışı bir istekte sınırı açıklar.
          </p>
        )}
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.id} className={it.role === "msg" ? "flex justify-end" : "flex justify-start"}>
              <div className="max-w-[92%]">
                <div
                  className={
                    it.role === "msg"
                      ? "whitespace-pre-wrap rounded-[14px] rounded-br-[4px] bg-paper-2 px-3.5 py-2 text-sm"
                      : "whitespace-pre-wrap rounded-[14px] rounded-bl-[4px] bg-ai px-3.5 py-2 text-sm text-ai-ink"
                  }
                >
                  {it.content}
                </div>
                <div className="mt-1 text-xs text-ink-3">
                  {it.role === "msg" ? "Sen" : "Yapay zekâ"} · {formatTime(it.created_at)}
                </div>
                {it.role === "ai" && it.out_of_level && <p className="mt-1 text-xs text-ink-2">{OUT_OF_LEVEL_LINE}</p>}
              </div>
            </li>
          ))}
        </ul>
        {warning && (
          <div className="mt-3">
            <Notice tone="warn">{warning}</Notice>
          </div>
        )}
        {busy && <p className="mt-3 text-sm text-ink-3">Yanıt bekleniyor…</p>}
      </div>

      <div className="border-t border-line px-4 py-3">
        {error && (
          <div className="mb-2">
            <Notice tone="warn">{error}</Notice>
          </div>
        )}
        <label htmlFor="chat-input" className="sr-only">
          Mesajın
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id="chat-input"
            className="field max-h-40 flex-1 resize-none"
            rows={2}
            placeholder="Mesajını yaz"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={busy}
            maxLength={2000}
          />
          <button type="button" className="btn btn-secondary shrink-0" onClick={() => void send()} disabled={busy || !text.trim()}>
            Gönder
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-3">Enter gönderir, Shift+Enter yeni satır.</p>
      </div>
    </section>
  );
}
