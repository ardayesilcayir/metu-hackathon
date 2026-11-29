import { NextResponse } from "next/server";
import { getRepo } from "@/lib/db";
import { newId, newToken, nowIso } from "@/lib/ids";
import { lmsConfigured, lmsNickname, lmsTeacherKey, signAppKey, verifyLaunchToken, LaunchError } from "@/lib/lms/verify";
import type { LaunchContext } from "@/lib/lms/types";
import type { Assignment } from "@/lib/types";

/**
 * LMS başlatma noktası. GET ?token=… (iframe src) veya POST (form: id_token / JSON: token).
 * Belirteci doğrular, bağlamı eşler, kısa ömürlü uygulama anahtarı üretir ve role göre yönlendirir:
 *   instructor → /embed/ayar (ödev yoksa) | /embed/ogretmen
 *   learner    → /embed/calisma (ödev yoksa Türkçe hata)
 */
async function readToken(req: Request): Promise<string> {
  const url = new URL(req.url);
  const q = url.searchParams.get("token") ?? url.searchParams.get("id_token");
  if (q) return q;
  if (req.method !== "POST") return "";
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const j = (await req.json().catch(() => ({}))) as { token?: string; id_token?: string };
    return j.token ?? j.id_token ?? "";
  }
  const form = await req.formData().catch(() => null);
  const v = form?.get("id_token") ?? form?.get("token");
  return typeof v === "string" ? v : "";
}

function errorRedirect(req: Request, message: string) {
  const u = new URL("/embed/hata", req.url);
  u.searchParams.set("m", message);
  return NextResponse.redirect(u, 303);
}

async function ensureAssignment(ctx: LaunchContext, level: NonNullable<LaunchContext["custom"]["seviye_level"]>): Promise<Assignment> {
  const repo = getRepo();
  const existing = await repo.getAssignmentByResourceLink(ctx.platform, ctx.resource_link_id);
  if (existing) return existing;
  return repo.createAssignment({
    id: newId(),
    teacher_key: lmsTeacherKey(ctx),
    body: ctx.resource_body?.trim() || ctx.resource_title,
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

async function launch(req: Request) {
  if (!lmsConfigured()) return errorRedirect(req, "LMS bağlantısı yapılandırılmamış (LMS_SHARED_SECRET).");
  let ctx: LaunchContext;
  try {
    ctx = await verifyLaunchToken(await readToken(req));
  } catch (err) {
    if (err instanceof LaunchError) return errorRedirect(req, err.message);
    throw err;
  }

  const repo = getRepo();
  const url = new URL(req.url);
  const focus = url.searchParams.get("session");

  try {
    if (ctx.role === "instructor") {
      let assignment = await repo.getAssignmentByResourceLink(ctx.platform, ctx.resource_link_id);
      if (!assignment && ctx.custom.seviye_level) assignment = await ensureAssignment(ctx, ctx.custom.seviye_level);
      if (assignment && ctx.return_url && assignment.lms_return_url !== ctx.return_url) {
        assignment = await repo.updateAssignment(assignment.id, { lms_return_url: ctx.return_url });
      }
      const key = await signAppKey({ kind: "teacher", teacher_key: lmsTeacherKey(ctx), launch: ctx });
      const dest = new URL(assignment ? "/embed/ogretmen" : "/embed/ayar", req.url);
      dest.searchParams.set("key", key);
      if (assignment) dest.searchParams.set("id", assignment.id);
      if (focus) dest.searchParams.set("session", focus);
      return NextResponse.redirect(dest, 303);
    }

    // learner
    const assignment = await repo.getAssignmentByResourceLink(ctx.platform, ctx.resource_link_id);
    if (!assignment) return errorRedirect(req, "Öğretmen bu etkinlik için henüz seviye seçmedi. Daha sonra tekrar dene.");
    let session = await repo.findSessionByLmsUser(assignment.id, ctx.user_sub);
    if (!session) {
      session = await repo.createSession({
        id: newId(),
        assignment_id: assignment.id,
        token: newToken(),
        nickname: lmsNickname(ctx),
        lms_user_sub: ctx.user_sub,
        draft: "",
        first_draft: "",
        revision_count: 0,
        status: "working",
        consent_at: nowIso(),
        created_at: nowIso(),
      });
    }
    const key = await signAppKey({ kind: "student", session_token: session.token, assignment_id: assignment.id });
    const dest = new URL("/embed/calisma", req.url);
    dest.searchParams.set("key", key);
    return NextResponse.redirect(dest, 303);
  } catch (err) {
    console.error("[lms/launch]", err);
    return errorRedirect(req, "Ödev şu anda açılamıyor. Lütfen birkaç saniye sonra tekrar dene.");
  }
}

export const GET = launch;
export const POST = launch;
