import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { ensureTeacherKey, getTeacherKey } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { newCode, newId, nowIso } from "@/lib/ids";
import { isLevel } from "@/lib/levels";

/** POST /api/assignments — ödev oluştur. Gövde: { body, level } */
export const POST = handle(async (req) => {
  const input = await readJson<{ body?: unknown; level?: unknown }>(req);
  const body = str(input.body, 5000).trim();
  const level = typeof input.level === "number" ? input.level : NaN;
  if (body.length < 10) throw new ApiError(400, "Ödev metni en az 10 karakter olmalı.");
  if (!isLevel(level)) throw new ApiError(400, "Seviye 1 ile 5 arasında olmalı.");

  const repo = getRepo();
  const teacher_key = await ensureTeacherKey();
  let code = newCode();
  for (let i = 0; i < 5 && (await repo.getAssignmentByCode(code)); i++) code = newCode();

  const assignment = await repo.createAssignment({
    id: newId(),
    teacher_key,
    body,
    level,
    code,
    created_at: nowIso(),
  });
  return ok(assignment, 201);
});

/** GET /api/assignments — öğretmenin ödevleri. */
export const GET = handle(async () => {
  const key = await getTeacherKey();
  if (!key) return ok([]);
  return ok(await getRepo().listAssignmentsByTeacher(key));
});
