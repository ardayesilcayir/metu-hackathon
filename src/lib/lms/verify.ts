import { createHash } from "node:crypto";
import { SignJWT, jwtVerify, errors as joseErrors, type JWTPayload } from "jose";
import { isLevel } from "../levels";
import type { AppKeyClaims, LaunchContext, LmsRole } from "./types";

/**
 * Başlatma belirteci doğrulama — MVP: LMS_SHARED_SECRET ile HS256.
 *
 * Gerçek LTI 1.3'e geçiş (OIDC login, RS256, platform JWKS, nonce/state) yalnızca bu dosyayı
 * değiştirmeli: `verifyLaunchToken` içindeki anahtar/algoritma seçimi ve `CLAIM` eşlemesi
 * burada; çağıranlar yalnızca `LaunchContext` görür.
 */

/** LTI 1.3 talep adları. Ürün genelinde tek eşleme. */
export const CLAIM = {
  message_type: "https://purl.imsglobal.org/spec/lti/claim/message_type",
  version: "https://purl.imsglobal.org/spec/lti/claim/version",
  deployment_id: "https://purl.imsglobal.org/spec/lti/claim/deployment_id",
  context: "https://purl.imsglobal.org/spec/lti/claim/context",
  resource_link: "https://purl.imsglobal.org/spec/lti/claim/resource_link",
  roles: "https://purl.imsglobal.org/spec/lti/claim/roles",
  launch_presentation: "https://purl.imsglobal.org/spec/lti/claim/launch_presentation",
  custom: "https://purl.imsglobal.org/spec/lti/claim/custom",
} as const;

const ROLE_INSTRUCTOR = "http://purl.imsglobal.org/vocab/lis/v2/membership#Instructor";
const ROLE_LEARNER = "http://purl.imsglobal.org/vocab/lis/v2/membership#Learner";

export class LaunchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LaunchError";
  }
}

function secret(name: "LMS_SHARED_SECRET" | "APP_SECRET"): Uint8Array {
  const v = process.env[name]?.trim() || (name === "APP_SECRET" ? process.env.LMS_SHARED_SECRET?.trim() : "");
  if (!v || v.length < 16) throw new LaunchError(`${name} tanımlı değil veya çok kısa (en az 16 karakter).`);
  return new TextEncoder().encode(v);
}

export function lmsConfigured(): boolean {
  return (process.env.LMS_SHARED_SECRET?.trim().length ?? 0) >= 16;
}

function asString(v: unknown, max = 500): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

function mapRole(roles: unknown): LmsRole | null {
  const list = Array.isArray(roles) ? roles.filter((r) => typeof r === "string") : typeof roles === "string" ? [roles] : [];
  if (list.some((r) => r === ROLE_INSTRUCTOR || /#Instructor$/i.test(r) || r === "instructor")) return "instructor";
  if (list.some((r) => r === ROLE_LEARNER || /#Learner$/i.test(r) || r === "learner")) return "learner";
  return null;
}

/** JWT payload → LaunchContext. Tüm eşleme burada. */
export function mapClaims(p: JWTPayload): LaunchContext {
  const context = (p[CLAIM.context] ?? {}) as Record<string, unknown>;
  const rl = (p[CLAIM.resource_link] ?? {}) as Record<string, unknown>;
  const lp = (p[CLAIM.launch_presentation] ?? {}) as Record<string, unknown>;
  const custom = (p[CLAIM.custom] ?? {}) as Record<string, unknown>;

  const platform = asString(p.iss, 200);
  const deployment_id = asString(p[CLAIM.deployment_id]);
  const context_id = asString(context.id);
  const resource_link_id = asString(rl.id);
  const user_sub = asString(p.sub, 200);
  const role = mapRole(p[CLAIM.roles]);

  if (!platform || !deployment_id || !context_id || !resource_link_id || !user_sub)
    throw new LaunchError("Başlatma belirtecinde zorunlu alanlar eksik (iss, deployment, context, resource_link, sub).");
  if (!role) throw new LaunchError("Başlatma belirtecinde tanınan bir rol yok (Instructor veya Learner).");

  const lvl = Number(custom.seviye_level);
  const grade = asString(custom.grade, 40);
  return {
    platform,
    deployment_id,
    context_id,
    resource_link_id,
    resource_title: asString(rl.title, 300) ?? "Ödev",
    resource_body: asString(rl.description, 5000),
    user_sub,
    role,
    return_url: asString(lp.return_url, 1000),
    custom: { ...(isLevel(lvl) ? { seviye_level: lvl } : {}), ...(grade ? { grade } : {}) },
  };
}

/** LMS'den gelen belirteci doğrular. Süresi dolmuş veya imzası bozuk belirteç Türkçe hata üretir. */
export async function verifyLaunchToken(token: string): Promise<LaunchContext> {
  if (!token) throw new LaunchError("Başlatma belirteci yok.");
  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, secret("LMS_SHARED_SECRET"), {
      algorithms: ["HS256"],
      audience: "seviye",
      clockTolerance: 30,
    }));
  } catch (err) {
    if (err instanceof joseErrors.JWTExpired) throw new LaunchError("Başlatma belirtecinin süresi dolmuş. LMS'den ödevi yeniden aç.");
    throw new LaunchError("Başlatma belirteci doğrulanamadı. LMS'den ödevi yeniden aç.");
  }
  if (payload[CLAIM.message_type] && payload[CLAIM.message_type] !== "LtiResourceLinkRequest")
    throw new LaunchError("Desteklenmeyen başlatma türü.");
  return mapClaims(payload);
}

/**
 * LaunchContext'ten belirteç üretir. Yalnızca örnek LMS ve testler için;
 * gerçek bir LMS kendi anahtarıyla imzalar.
 */
export async function signLaunchToken(ctx: LaunchContext, ttlSeconds = 300): Promise<string> {
  return new SignJWT({
    [CLAIM.message_type]: "LtiResourceLinkRequest",
    [CLAIM.version]: "1.3.0",
    [CLAIM.deployment_id]: ctx.deployment_id,
    [CLAIM.context]: { id: ctx.context_id },
    [CLAIM.resource_link]: { id: ctx.resource_link_id, title: ctx.resource_title, description: ctx.resource_body },
    [CLAIM.roles]: [ctx.role === "instructor" ? ROLE_INSTRUCTOR : ROLE_LEARNER],
    [CLAIM.launch_presentation]: ctx.return_url ? { return_url: ctx.return_url } : {},
    [CLAIM.custom]: ctx.custom,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ctx.platform)
    .setSubject(ctx.user_sub)
    .setAudience("seviye")
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secret("LMS_SHARED_SECRET"));
}

/** Gömülü ekranların kullandığı kısa ömürlü uygulama anahtarı (çerez yerine Authorization başlığı). */
export async function signAppKey(claims: AppKeyClaims, ttl = "8h"): Promise<string> {
  return new SignJWT({ ...claims })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("seviye-app")
    .setIssuedAt()
    .setExpirationTime(ttl)
    .sign(secret("APP_SECRET"));
}

export async function verifyAppKey(key: string): Promise<AppKeyClaims | null> {
  try {
    const { payload } = await jwtVerify(key, secret("APP_SECRET"), { algorithms: ["HS256"], audience: "seviye-app" });
    if (payload.kind === "teacher" && typeof payload.teacher_key === "string" && payload.launch)
      return { kind: "teacher", teacher_key: payload.teacher_key, launch: payload.launch as LaunchContext };
    if (payload.kind === "student" && typeof payload.session_token === "string" && typeof payload.assignment_id === "string")
      return { kind: "student", session_token: payload.session_token, assignment_id: payload.assignment_id };
    return null;
  } catch {
    return null;
  }
}

/** Sonuç gönderiminde LMS'ye verilen imza (gövde özeti + bağlam). */
export async function signOutcomeToken(bodyJson: string, ctx: { platform: string; resource_link_id: string; user_sub: string }) {
  const hash = createHash("sha256").update(bodyJson).digest("base64url");
  return new SignJWT({ body_sha256: hash, platform: ctx.platform, resource_link_id: ctx.resource_link_id, sub: ctx.user_sub })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("seviye")
    .setAudience(ctx.platform)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(secret("LMS_SHARED_SECRET"));
}

export async function verifyOutcomeToken(token: string, bodyJson: string, platform: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, secret("LMS_SHARED_SECRET"), { algorithms: ["HS256"], issuer: "seviye", audience: platform });
    return payload.body_sha256 === createHash("sha256").update(bodyJson).digest("base64url");
  } catch {
    return false;
  }
}

/** LMS öğretmeni için sabit öğretmen anahtarı: ders + dağıtım bazında. Gerçek kimlik saklanmaz. */
export function lmsTeacherKey(ctx: LaunchContext): string {
  return "lms:" + createHash("sha256").update(`${ctx.platform}|${ctx.deployment_id}|${ctx.context_id}`).digest("base64url").slice(0, 32);
}

/** user_sub'dan rumuz: "Öğrenci-" + kısa özet. Gerçek ad hiçbir zaman alınmaz. */
export function lmsNickname(ctx: LaunchContext): string {
  const h = createHash("sha256").update(`${ctx.platform}|${ctx.user_sub}`).digest("hex").slice(0, 4).toUpperCase();
  return `Öğrenci-${h}`;
}
