import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { newId, newToken, normalizeCode, nowIso } from "@/lib/ids";

/**
 * POST /api/sessions — kod + rumuz + onay ile oturum başlat.
 * Aynı ödevde aynı rumuz tekrar katılırsa mevcut oturuma geri döner.
 */
export const POST = handle(async (req) => {
  const input = await readJson<{ code?: unknown; nickname?: unknown; consent?: unknown }>(req);
  const code = normalizeCode(str(input.code, 20));
  const nickname = str(input.nickname, 40).trim();
  if (!code) throw new ApiError(400, "Sınıf kodunu yaz.");
  if (nickname.length < 2) throw new ApiError(400, "Rumuz en az 2 karakter olmalı.");
  if (/[@\d]{6,}/.test(nickname)) throw new ApiError(400, "Rumuzda e-posta veya numara kullanma.");
  if (input.consent !== true) throw new ApiError(400, "Devam etmek için kayıt bilgilendirmesini onaylamalısın.");

  const repo = getRepo();
  const assignment = await repo.getAssignmentByCode(code);
  if (!assignment) throw new ApiError(404, "Bu kodla açık bir ödev yok. Kodu kontrol et.");

  let session = await repo.findSessionByNickname(assignment.id, nickname);
  if (!session) {
    session = await repo.createSession({
      id: newId(),
      assignment_id: assignment.id,
      token: newToken(),
      nickname,
      draft: "",
      first_draft: "",
      revision_count: 0,
      status: "working",
      consent_at: nowIso(),
      created_at: nowIso(),
    });
  }
  await setSessionCookie(session.token);
  return ok({ session: { ...session, token: undefined }, assignment: { code: assignment.code, level: assignment.level } }, 201);
});
