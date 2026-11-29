import { handle, ok } from "@/lib/api";
import { ensureTeacherKey } from "@/lib/auth";

/** POST /api/teacher — öğretmen anahtarı üretir (çerez). */
export const POST = handle(async () => {
  const key = await ensureTeacherKey();
  return ok({ teacher_key: key });
});
