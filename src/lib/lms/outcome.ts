import { shortProcessLine } from "../declaration";
import { getRepo } from "../db";
import { nowIso } from "../ids";
import type { Assignment, Session, Submission } from "../types";
import type { OutcomePayload } from "./types";
import { signOutcomeToken } from "./verify";

export type OutcomeResult = { status: "sent" } | { status: "failed"; error: string } | { status: "none" };

function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

export function buildOutcomePayload(assignment: Assignment, session: Session, submission: Submission): OutcomePayload {
  const s = submission.summary_json;
  const summary_lines = [
    shortProcessLine(s),
    `Son metin ${s.final_word_count} kelime; taslak yaklaşık ${s.revision_count} kez değişti.`,
    ...(s.paste_chars > 0 ? [`Taslağa dışarıdan ${s.paste_chars} karakter yapıştırıldı.`] : []),
    ...(s.ai_gave_text_count > 0 ? [`Yapay zekâ ${s.ai_gave_text_count} kez kısa metin önerdi.`] : []),
  ];
  return {
    version: "seviye-outcome/1",
    platform: assignment.platform ?? "",
    deployment_id: assignment.deployment_id ?? "",
    context_id: assignment.context_id ?? "",
    resource_link_id: assignment.resource_link_id ?? "",
    user_sub: session.lms_user_sub ?? "",
    status: "submitted_pending_review",
    status_text: "Teslim edildi, öğretmen değerlendirmesi bekleniyor",
    submitted_at: submission.submitted_at,
    final_draft: submission.final_draft,
    declaration: submission.declaration,
    summary_lines,
    objection: submission.objection,
    teacher_panel: {
      launch_url: `${appUrl()}/api/lms/launch`,
      resource_link_id: assignment.resource_link_id ?? "",
      focus_session_id: session.id,
    },
  };
}

/**
 * Teslim sonucunu LMS'nin return_url adresine gönderir. Not / puan göndermez.
 * Başarısızlık teslimi engellemez; durum submissions üzerinde saklanır ve öğretmen panelinden yeniden denenir.
 */
export async function sendOutcome(assignment: Assignment, session: Session, submission: Submission): Promise<OutcomeResult> {
  const repo = getRepo();
  if (!assignment.platform || !assignment.lms_return_url || !session.lms_user_sub) {
    await repo.updateSubmission(session.id, { lms_outcome_status: "none" });
    return { status: "none" };
  }
  const payload = buildOutcomePayload(assignment, session, submission);
  const body = JSON.stringify(payload);
  let result: OutcomeResult;
  try {
    const token = await signOutcomeToken(body, { platform: assignment.platform, resource_link_id: payload.resource_link_id, user_sub: payload.user_sub });
    const res = await fetch(assignment.lms_return_url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body,
      signal: AbortSignal.timeout(6000),
    });
    result = res.ok ? { status: "sent" } : { status: "failed", error: `LMS ${res.status} yanıtı verdi` };
  } catch (err) {
    result = { status: "failed", error: (err as Error).message.slice(0, 200) };
  }
  await repo.updateSubmission(session.id, {
    lms_outcome_status: result.status,
    lms_outcome_error: result.status === "failed" ? result.error : null,
    lms_outcome_at: nowIso(),
  });
  return result;
}
