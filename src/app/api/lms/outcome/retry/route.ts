import { ApiError, handle, ok, readJson } from "@/lib/api";
import { getTeacherKey } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { sendOutcome } from "@/lib/lms/outcome";

/** POST /api/lms/outcome/retry — öğretmen, LMS'ye iletilemeyen teslimi yeniden gönderir. Gövde: { session_id } */
export const POST = handle(async (req) => {
  const input = await readJson<{ session_id?: unknown }>(req);
  const sessionId = typeof input.session_id === "string" ? input.session_id : "";
  if (!sessionId) throw new ApiError(400, "Oturum belirtilmedi.");
  const repo = getRepo();
  const session = await repo.getSessionById(sessionId);
  if (!session) throw new ApiError(404, "Öğrenci bulunamadı.");
  const assignment = await repo.getAssignmentById(session.assignment_id);
  if (!assignment) throw new ApiError(404, "Ödev bulunamadı.");
  if (assignment.teacher_key !== (await getTeacherKey())) throw new ApiError(403, "Bu ödev sana ait değil.");
  const submission = await repo.getSubmission(sessionId);
  if (!submission) throw new ApiError(409, "Bu öğrenci henüz teslim etmedi.");
  const result = await sendOutcome(assignment, session, submission);
  return ok({ result, submission: await repo.getSubmission(sessionId) });
});
