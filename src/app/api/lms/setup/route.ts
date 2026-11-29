import { ApiError, handle, ok, readJson } from "@/lib/api";
import { getAppKeyClaims } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { newId, nowIso } from "@/lib/ids";
import { isLevel } from "@/lib/levels";

/**
 * POST /api/lms/setup — öğretmen etkinliği eklerken seviyeyi seçer (Bearer: teacher anahtarı).
 * Gövde: { level }. Ödev yoksa oluşturur, varsa seviyeyi günceller.
 * GET — mevcut bağlam ve (varsa) ödev.
 */
export const GET = handle(async () => {
  const claims = await getAppKeyClaims();
  if (claims?.kind !== "teacher") throw new ApiError(401, "Bu ekran yalnızca LMS'den öğretmen olarak açılabilir.");
  const assignment = await getRepo().getAssignmentByResourceLink(claims.launch.platform, claims.launch.resource_link_id);
  const { resource_title, resource_body, custom } = claims.launch;
  return ok({ launch: { resource_title, resource_body, custom }, assignment });
});

export const POST = handle(async (req) => {
  const claims = await getAppKeyClaims();
  if (claims?.kind !== "teacher") throw new ApiError(401, "Bu ekran yalnızca LMS'den öğretmen olarak açılabilir.");
  const input = await readJson<{ level?: unknown; body?: unknown }>(req);
  const level = typeof input.level === "number" ? input.level : NaN;
  if (!isLevel(level)) throw new ApiError(400, "Seviye 1 ile 5 arasında olmalı.");
  const ctx = claims.launch;
  const repo = getRepo();
  const bodyText = typeof input.body === "string" && input.body.trim().length >= 10 ? input.body.trim().slice(0, 5000) : null;

  let assignment = await repo.getAssignmentByResourceLink(ctx.platform, ctx.resource_link_id);
  if (assignment) {
    assignment = await repo.updateAssignment(assignment.id, {
      level,
      ...(bodyText ? { body: bodyText } : {}),
      lms_return_url: ctx.return_url ?? assignment.lms_return_url ?? null,
      grade: ctx.custom.grade ?? assignment.grade ?? null,
    });
  } else {
    assignment = await repo.createAssignment({
      id: newId(),
      teacher_key: claims.teacher_key,
      body: bodyText ?? ctx.resource_body?.trim() ?? ctx.resource_title,
      level,
      code: null,
      created_at: nowIso(),
      platform: ctx.platform,
      deployment_id: ctx.deployment_id,
      context_id: ctx.context_id,
      resource_link_id: ctx.resource_link_id,
      resource_title: ctx.resource_title,
      lms_return_url: ctx.return_url ?? null,
      grade: ctx.custom.grade ?? null,
    });
  }
  return ok({ assignment }, 201);
});
