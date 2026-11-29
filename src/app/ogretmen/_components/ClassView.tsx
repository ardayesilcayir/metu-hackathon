"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LevelBadge, Notice, formatTime } from "@/components/ui";
import { authHeaders, captureEmbedKeyFromUrl } from "@/lib/client-key";
import type { Assignment, Event, Intent, StudentSummary, Submission, SummaryJson } from "@/lib/types";
import { CopyButton } from "./CopyButton";

interface Overview {
  assignment: Assignment;
  students: StudentSummary[];
  stats: {
    joined: number;
    submitted: number;
    within_level: number;
    out_of_level: number;
    objections: number;
  };
  detail: (StudentSummary & { events: Event[] }) | null;
}

const POLL_MS = 5000;

const INTENT_LABEL: Record<Intent, string> = {
  write: "hazır metin isteği",
  idea: "fikir",
  verify: "sorgulama",
  edit: "düzenleme",
  other: "diğer",
};

const INTENT_ORDER: Intent[] = ["idea", "verify", "edit", "write", "other"];

function intentsCompact(intents: SummaryJson["intents"]): string {
  const bits = INTENT_ORDER.filter((k) => intents[k] > 0).map((k) => `${intents[k]} ${INTENT_LABEL[k]}`);
  return bits.length ? bits.join(" · ") : "—";
}

function statusLabel(status: StudentSummary["session"]["status"]): string {
  return status === "submitted" ? "Teslim etti" : "Çalışıyor";
}

export function ClassView({
  assignmentId,
  embedded = false,
  initialSelected = null,
}: {
  assignmentId: string;
  /** LMS içinde gömülü: gezinme bağlantıları yok, kimlik Bearer ile gider. */
  embedded?: boolean;
  /** Açılışta seçili gelecek öğrenci oturumu (LMS "panelde gör" bağlantısı). */
  initialSelected?: string | null;
}) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [bodyOpen, setBodyOpen] = useState(false);

  const load = useCallback(
    async (sessionId: string | null) => {
      try {
        const url = sessionId
          ? `/api/assignments/${assignmentId}?session=${encodeURIComponent(sessionId)}`
          : `/api/assignments/${assignmentId}`;
        const res = await fetch(url, { credentials: "same-origin", cache: "no-store", headers: authHeaders() });
        if (res.status === 403) {
          setError("Bu ödev bu tarayıcıdaki öğretmen hesabına ait değil.");
          return;
        }
        if (res.status === 404) {
          setError("Ödev bulunamadı.");
          return;
        }
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          setError(j.error ?? "Veriler şu anda yüklenemiyor.");
          return;
        }
        const j = (await res.json()) as Overview;
        setData(j);
        setError(null);
      } catch {
        setError((prev) => prev ?? "Bağlantı kurulamadı. Lütfen tekrar dene.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [assignmentId],
  );

  useEffect(() => {
    if (embedded) captureEmbedKeyFromUrl();
    const first = setTimeout(() => void load(selected), 0);
    const t = setInterval(() => void load(selected), POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load, selected, embedded]);

  function selectStudent(id: string) {
    setSelected((cur) => (cur === id ? null : id));
  }

  function refresh() {
    setRefreshing(true);
    void load(selected);
  }

  if (loading && !data) {
    return <p className="text-ink-2">Yükleniyor…</p>;
  }

  if (error && !data) {
    return (
      <div className="card max-w-xl p-6">
        <p className="text-ink">{error}</p>
        {!embedded && (
          <Link href="/ogretmen" className="btn btn-secondary mt-4">
            Ödevlerime dön
          </Link>
        )}
      </div>
    );
  }

  if (!data) return null;

  const { assignment, students, stats } = data;
  const detail = data.detail && data.detail.session.id === selected ? data.detail : null;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const joinLink = `${origin}/katil?kod=${assignment.code ?? ""}`;
  const longBody = assignment.body.length > 220;
  const bodyShown = longBody && !bodyOpen ? `${assignment.body.slice(0, 220).trimEnd()}…` : assignment.body;

  return (
    <div className="grid gap-6">
      {!embedded && (
        <nav className="text-sm text-ink-3">
          <Link href="/ogretmen" className="hover:text-ink">
            Ödevlerim
          </Link>
          <span className="mx-1.5">/</span>
          <span>Sınıf ekranı</span>
        </nav>
      )}

      <header className="card p-5 sm:p-6">
        {assignment.code === null && assignment.resource_title && (
          <h1 className="mb-2 text-[1.35rem]">{assignment.resource_title}</h1>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <LevelBadge level={assignment.level} />
          {stats.joined > 0 && (
            <span className="text-sm text-ink-3">Her 5 saniyede güncellenir.</span>
          )}
        </div>
        <p className="mt-3 max-w-prose whitespace-pre-wrap text-ink">{bodyShown}</p>
        {longBody && (
          <button type="button" className="mt-1 text-sm font-medium text-accent" onClick={() => setBodyOpen((v) => !v)}>
            {bodyOpen ? "Daha az göster" : "Tamamını göster"}
          </button>
        )}
        {assignment.code !== null && (
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:gap-6">
            <div>
              <div className="text-xs text-ink-3">Sınıf kodu</div>
              <div className="code text-2xl text-accent">{assignment.code}</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-ink-3">Katılım bağlantısı</div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-sm text-ink-2">{joinLink}</code>
                <CopyButton text={joinLink} className="shrink-0" />
              </div>
            </div>
          </div>
        )}
      </header>

      <section aria-label="Sınıf özeti" className="card grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
        <Stat label="Katılan" value={stats.joined} />
        <Stat label="Teslim eden" value={stats.submitted} />
        <Stat label="Seviye içinde kullanan" value={stats.within_level} />
        <Stat label="Seviye dışı istek yapan" value={stats.out_of_level} />
        {stats.objections > 0 && <Stat label="İtiraz eden" value={stats.objections} />}
      </section>

      {error && (
        <div role="status" className="notice border-warn/25 bg-warn-soft text-warn">
          {error}
        </div>
      )}

      <div className={`grid gap-6 ${selected ? "lg:grid-cols-[1fr_1fr]" : ""}`}>
        <section aria-label="Öğrenciler" className="min-w-0">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[1.25rem]">Öğrenciler</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refresh} disabled={refreshing}>
              {refreshing ? "Yenileniyor…" : "Yenile"}
            </button>
          </div>

          {students.length === 0 ? (
            <div className="card p-6 text-ink-2">
              {assignment.code === null
                ? "Henüz katılan öğrenci yok. Öğrenciler ödevi açtığında burada görünür."
                : "Henüz katılan öğrenci yok. Kodu paylaştığında öğrenciler burada görünür."}
            </div>
          ) : (
            <div className="card scroll-x">
              <table className="w-full text-sm">
                <thead className="bg-paper-2/50 text-left text-xs text-ink-3">
                  <tr className="border-b border-line">
                    <th className="px-3 py-2 font-medium">Rumuz</th>
                    <th className="px-3 py-2 font-medium">Durum</th>
                    <th className="px-3 py-2 text-right font-medium">Mesaj</th>
                    <th className="px-3 py-2 font-medium">AI kullanım amaçları</th>
                    <th className="px-3 py-2 text-right font-medium">Seviye dışı istek</th>
                    <th className="px-3 py-2 font-medium">İtiraz</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const active = s.session.id === selected;
                    return (
                      <tr
                        key={s.session.id}
                        className={`cursor-pointer border-b border-line last:border-b-0 ${
                          active ? "bg-accent-soft/70" : "hover:bg-paper-2/60"
                        }`}
                        onClick={() => selectStudent(s.session.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectStudent(s.session.id);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-pressed={active}
                      >
                        <td className="px-3 py-2.5 font-semibold">{s.session.nickname}</td>
                        <td className="px-3 py-2.5">
                          <span className={`pill ${s.session.status === "submitted" ? "bg-ok-soft text-ok" : "bg-paper-2 text-ink-2"}`}>
                            {statusLabel(s.session.status)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{s.summary.message_count}</td>
                        <td className="px-3 py-2.5 text-ink-2">{intentsCompact(s.summary.intents)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{s.summary.out_of_level_count}</td>
                        <td className="px-3 py-2.5 text-ink-2">{s.submission?.objection ? "Var" : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <section aria-label="Öğrenci detayı" className="min-w-0">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[1.25rem]">Öğrenci detayı</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => selectStudent(selected)}>
                Kapat
              </button>
            </div>
            {detail ? <DetailPanel detail={detail} onChanged={refresh} /> : <div className="card p-6 text-ink-2">Yükleniyor…</div>}
          </section>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-4 py-3">
      <div className="num text-[1.75rem]">{value}</div>
      <div className="text-xs text-ink-3">{label}</div>
    </div>
  );
}

function DetailPanel({ detail, onChanged }: { detail: StudentSummary & { events: Event[] }; onChanged: () => void }) {
  const { session, summary, submission, events } = detail;
  const firstDraft = session.first_draft?.trim() ?? "";
  const finalDraft = (submission?.final_draft ?? session.draft ?? "").trim();
  const showBoth = firstDraft && finalDraft && firstDraft !== finalDraft;

  return (
    <div className="card grid gap-5 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="display text-[1.2rem] font-bold">{session.nickname}</span>
        <span className={`pill ${session.status === "submitted" ? "bg-ok-soft text-ok" : "bg-paper-2 text-ink-2"}`}>
          {statusLabel(session.status)}
        </span>
      </div>

      <div className="text-sm text-ink-2">
        {summary.message_count} mesaj · {intentsCompact(summary.intents)} · {summary.out_of_level_count} seviye dışı istek
        {summary.ai_gave_text_count > 0 && <> · AI {summary.ai_gave_text_count} kez metin önerdi</>}
        {summary.paste_chars > 0 && <> · {summary.paste_chars} karakter yapıştırıldı</>}
        {" · "}
        {summary.final_word_count} kelime
      </div>

      {submission && <LmsOutcome sessionId={session.id} submission={submission} onChanged={onChanged} />}

      {submission && (
        <div>
          <h3>Etik beyan</h3>
          <p className="mt-1 whitespace-pre-wrap border-l-[3px] border-accent pl-3 text-sm">{submission.declaration}</p>
        </div>
      )}

      {submission?.objection && (
        <div>
          <h3>Öğrencinin notu</h3>
          <p className="mt-1 whitespace-pre-wrap text-sm">{submission.objection}</p>
        </div>
      )}

      <Drafts first={firstDraft} final={finalDraft} both={Boolean(showBoth)} submission={submission} />

      <div>
        <h3>Süreç</h3>
        {events.length === 0 ? (
          <p className="mt-1 text-sm text-ink-2">Henüz kayıtlı olay yok.</p>
        ) : (
          <ol className="mt-2 grid gap-2">
            {events.map((e) => (
              <li key={e.id}>
                <EventLine e={e} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

/** LMS'ye iletim durumu; yalnızca LMS ödevlerinde (status sent/failed) görünür. */
function LmsOutcome({ sessionId, submission, onChanged }: { sessionId: string; submission: Submission; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = submission.lms_outcome_status;
  if (status !== "sent" && status !== "failed") return null;

  if (status === "sent") {
    return <Notice tone="ok">Teslim iletildi.</Notice>;
  }

  async function retry() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/lms/outcome/retry", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: authHeaders({ "content-type": "application/json" }),
        body: JSON.stringify({ session_id: sessionId }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(j.error ?? "Yeniden gönderilemedi. Lütfen tekrar dene.");
        return;
      }
      onChanged();
    } catch {
      setError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Notice>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div>Teslim iletilemedi.</div>
          {submission.lms_outcome_error && <div className="mt-0.5 text-xs opacity-80">{submission.lms_outcome_error}</div>}
          {error && <div className="mt-0.5 text-xs text-warn">{error}</div>}
        </div>
        <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => void retry()} disabled={busy}>
          {busy ? "Gönderiliyor…" : "Yeniden gönder"}
        </button>
      </div>
    </Notice>
  );
}

function Drafts({
  first,
  final,
  both,
  submission,
}: {
  first: string;
  final: string;
  both: boolean;
  submission: Submission | null;
}) {
  if (!final && !first) return null;
  const finalTitle = submission ? "Teslim edilen metin" : "Güncel taslak";
  if (both) {
    return (
      <div className="grid gap-3 lg:grid-cols-2">
        <DraftBox title="İlk taslak" text={first} />
        <DraftBox title={finalTitle} text={final} />
      </div>
    );
  }
  return <DraftBox title={finalTitle} text={final || first} />;
}

function DraftBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="min-w-0">
      <h3>{title}</h3>
      <div className="sheet mt-1 max-h-64 overflow-y-auto p-3 text-sm whitespace-pre-wrap">
        {text}
      </div>
    </div>
  );
}

function EventLine({ e }: { e: Event }) {
  const time = <span className="shrink-0 text-xs tabular-nums text-ink-3">{formatTime(e.created_at)}</span>;

  if (e.type === "msg") {
    return (
      <div className="flex items-start gap-2">
        {time}
        <div className="min-w-0 flex-1 rounded-md bg-paper-2 px-3 py-2 text-sm">
          <div className="mb-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
            <span className="font-semibold text-ink-2">Öğrenci</span>
            {e.intent && <span>{INTENT_LABEL[e.intent]}</span>}
            {e.out_of_level && <span className="pill bg-surface text-ink-2">seviye dışı</span>}
          </div>
          <div className="whitespace-pre-wrap">{e.content}</div>
        </div>
      </div>
    );
  }
  if (e.type === "ai") {
    return (
      <div className="flex items-start gap-2">
        {time}
        <div className="min-w-0 flex-1 rounded-md bg-ai px-3 py-2 text-sm text-ai-ink">
          <div className="mb-0.5 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold">AI</span>
            {e.ai_gave_text && <span className="pill bg-surface text-ink-2">metin önerdi</span>}
          </div>
          <div className="whitespace-pre-wrap">{e.content}</div>
        </div>
      </div>
    );
  }
  let text: string;
  switch (e.type) {
    case "paste":
      text = `${Number.parseInt(e.content, 10) || 0} karakter yapıştırıldı`;
      break;
    case "submit":
      text = "Teslim edildi";
      break;
    case "objection":
      text = "İtiraz eklendi";
      break;
    case "draft":
      text = "Taslak güncellendi";
      break;
    default:
      text = e.type;
  }
  return (
    <div className="flex items-center gap-2 text-sm text-ink-2">
      {time}
      <span>{text}</span>
    </div>
  );
}
