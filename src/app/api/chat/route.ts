import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { getCurrentSession } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isMeaningfulRevision } from "@/lib/draft";
import { newId, nowIso } from "@/lib/ids";
import { chat, type ChatTurn } from "@/lib/llm";
import { containsPii, PII_WARNING } from "@/lib/pii";
import type { Level } from "@/lib/types";

/**
 * POST /api/chat — seviye bağlamında AI yanıtı. Gövde: { message, draft? }
 * Seviye 1'de model çağrılmaz. Kişisel bilgi tespit edilirse mesaj saklanmaz.
 */
export const POST = handle(async (req) => {
  const session = await getCurrentSession();
  if (!session) throw new ApiError(401, "Önce sınıf koduyla katıl.");
  if (session.status === "submitted") throw new ApiError(409, "Ödev teslim edildi; sohbet kapalı.");

  const input = await readJson<{ message?: unknown; draft?: unknown }>(req);
  const message = str(input.message, 2000).trim();
  if (!message) throw new ApiError(400, "Mesaj boş olamaz.");

  const repo = getRepo();
  const assignment = await repo.getAssignmentById(session.assignment_id);
  if (!assignment) throw new ApiError(404, "Ödev bulunamadı.");

  if (assignment.level === 1) {
    return ok({
      reply: "Bu ödevde yapay zekâ yardımı kapalı. Öğretmenin bu ödevi kendi başına yazmanı istiyor.",
      intent: "other",
      out_of_level: true,
      ai_gave_text: false,
      source: "level1",
      stored: false,
    });
  }

  if (containsPii(message)) {
    return ok({ reply: PII_WARNING, intent: "other", out_of_level: false, ai_gave_text: false, source: "pii", stored: false });
  }

  // Taslak istekte geldiyse güncelle (tek yolculukta kaydet).
  const draft = typeof input.draft === "string" ? str(input.draft, 20000) : session.draft;
  if (typeof input.draft === "string" && draft !== session.draft) {
    await repo.updateSession(session.id, {
      draft,
      first_draft: session.first_draft || draft,
      revision_count: session.revision_count + (isMeaningfulRevision(session.draft, draft) ? 1 : 0),
    });
  }

  const prior = await repo.listEventsBySession(session.id);
  const history: ChatTurn[] = prior
    .filter((e) => e.type === "msg" || e.type === "ai")
    .map((e) => ({ role: e.type === "msg" ? "user" : "assistant", content: e.content }));

  const result = await chat({
    level: assignment.level as Exclude<Level, 1>,
    assignmentBody: assignment.body,
    draft,
    history,
    message,
    grade: assignment.grade ?? null,
  });

  const t = nowIso();
  await repo.addEvent({
    id: newId(),
    session_id: session.id,
    type: "msg",
    content: message,
    intent: result.intent,
    out_of_level: result.out_of_level,
    ai_gave_text: false,
    created_at: t,
  });
  await repo.addEvent({
    id: newId(),
    session_id: session.id,
    type: "ai",
    content: result.reply,
    intent: result.intent,
    out_of_level: result.out_of_level,
    ai_gave_text: result.ai_gave_text,
    created_at: new Date(Date.parse(t) + 1).toISOString(),
    prompt_version: result.prompt_version,
  });

  return ok({ ...result, stored: true });
});
