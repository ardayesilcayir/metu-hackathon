import { ApiError, handle, ok } from "@/lib/api";
import { getTeacherKey } from "@/lib/auth";
import { getAssignmentOverview, getStudentDetail } from "@/lib/services";

/**
 * GET /api/assignments/[id] — ödev + öğrenci özetleri (öğretmen).
 * ?session=<id> verilirse o öğrencinin detayı (olaylar, beyan) da döner.
 */
export const GET = handle(async (req, { params }) => {
  const { id } = await params;
  const overview = await getAssignmentOverview(id);
  if (!overview) throw new ApiError(404, "Ödev bulunamadı.");
  const key = await getTeacherKey();
  if (overview.assignment.teacher_key !== key) throw new ApiError(403, "Bu ödev sana ait değil.");

  const sessionId = new URL(req.url).searchParams.get("session");
  const detail = sessionId ? await getStudentDetail(sessionId) : null;
  if (detail && detail.session.assignment_id !== id) throw new ApiError(404, "Öğrenci bulunamadı.");
  return ok({ ...overview, detail });
});
