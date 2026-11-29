import { ApiError, handle, ok } from "@/lib/api";
import { getCurrentSession } from "@/lib/auth";
import { getRepo } from "@/lib/db";

/** GET /api/sessions/me — öğrencinin mevcut oturumu + ödev + olaylar + (varsa) teslim. */
export const GET = handle(async () => {
  const session = await getCurrentSession();
  if (!session) throw new ApiError(401, "Önce sınıf koduyla katıl.");
  const repo = getRepo();
  const [assignment, events, submission] = await Promise.all([
    repo.getAssignmentById(session.assignment_id),
    repo.listEventsBySession(session.id),
    repo.getSubmission(session.id),
  ]);
  if (!assignment) throw new ApiError(404, "Ödev bulunamadı.");
  return ok({
    session: { ...session, token: undefined },
    assignment: { id: assignment.id, code: assignment.code, body: assignment.body, level: assignment.level },
    events: events.filter((e) => e.type === "msg" || e.type === "ai"),
    submission,
  });
});
