import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { getCurrentSession } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { newId, nowIso } from "@/lib/ids";
import { sendOutcome } from "@/lib/lms/outcome";

/** POST /api/objection — teslim sonrası en çok 500 karakterlik itiraz notu. Beyanı silmez. */
export const POST = handle(async (req) => {
  const session = await getCurrentSession();
  if (!session) throw new ApiError(401, "Önce sınıf koduyla katıl.");
  if (session.status !== "submitted") throw new ApiError(409, "İtiraz yalnızca teslimden sonra eklenebilir.");

  const input = await readJson<{ objection?: unknown }>(req);
  const objection = str(input.objection, 500).trim();
  if (!objection) throw new ApiError(400, "İtiraz notu boş olamaz.");

  const repo = getRepo();
  const submission = await repo.updateObjection(session.id, objection);
  await repo.addEvent({
    id: newId(),
    session_id: session.id,
    type: "objection",
    content: objection,
    intent: null,
    out_of_level: false,
    ai_gave_text: false,
    created_at: nowIso(),
  });
  // LMS ödeviyse sonucu itirazla birlikte yeniden gönder (başarısızlık itirazı engellemez).
  const assignment = await repo.getAssignmentById(session.assignment_id);
  if (assignment?.platform) await sendOutcome(assignment, session, submission);
  return ok({ submission: (await repo.getSubmission(session.id)) ?? submission });
});
