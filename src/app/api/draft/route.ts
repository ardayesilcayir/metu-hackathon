import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { getCurrentSession } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { isMeaningfulRevision } from "@/lib/draft";
import { newId, nowIso } from "@/lib/ids";

/**
 * POST /api/draft — güncel taslağı kaydet. Gövde: { draft, paste_chars? }
 * paste_chars verilirse yalnızca karakter sayısı olay olarak tutulur; içerik saklanmaz.
 */
export const POST = handle(async (req) => {
  const session = await getCurrentSession();
  if (!session) throw new ApiError(401, "Önce sınıf koduyla katıl.");
  if (session.status === "submitted") throw new ApiError(409, "Ödev teslim edildi; taslak değiştirilemez.");

  const input = await readJson<{ draft?: unknown; paste_chars?: unknown }>(req);
  const draft = str(input.draft, 20000);
  const repo = getRepo();

  const changed = draft !== session.draft;
  const updated = changed
    ? await repo.updateSession(session.id, {
        draft,
        first_draft: session.first_draft || draft,
        revision_count: session.revision_count + (isMeaningfulRevision(session.draft, draft) ? 1 : 0),
      })
    : session;

  const pasteChars = Number(input.paste_chars);
  if (Number.isFinite(pasteChars) && pasteChars > 0) {
    await repo.addEvent({
      id: newId(),
      session_id: session.id,
      type: "paste",
      content: String(Math.floor(pasteChars)),
      intent: null,
      out_of_level: false,
      ai_gave_text: false,
      created_at: nowIso(),
    });
  }

  return ok({ revision_count: updated.revision_count, saved_at: nowIso() });
});
