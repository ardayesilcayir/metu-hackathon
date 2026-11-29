import { cookies, headers } from "next/headers";
import { getRepo } from "./db";
import { newToken } from "./ids";
import { verifyAppKey } from "./lms/verify";
import type { AppKeyClaims } from "./lms/types";
import type { Session } from "./types";

export const TEACHER_COOKIE = "seviye_teacher";
export const SESSION_COOKIE = "seviye_session";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 30,
};

/**
 * Kimlik iki yoldan gelir:
 * 1) Kod + rumuz akışı: httpOnly çerezler.
 * 2) LMS içinde gömülü ekranlar: iframe'de üçüncü taraf çerezine güvenilmez; kısa ömürlü
 *    uygulama anahtarı `Authorization: Bearer <key>` başlığıyla gelir.
 */
export async function getAppKeyClaims(): Promise<AppKeyClaims | null> {
  const h = await headers();
  const auth = h.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return verifyAppKey(auth.slice(7).trim());
}

/** Öğretmen anahtarını okur; yoksa null. */
export async function getTeacherKey(): Promise<string | null> {
  const claims = await getAppKeyClaims();
  if (claims?.kind === "teacher") return claims.teacher_key;
  const c = await cookies();
  return c.get(TEACHER_COOKIE)?.value ?? null;
}

/** Öğretmen anahtarı yoksa üretir ve çereze yazar (yalnızca route handler / server action içinde). */
export async function ensureTeacherKey(): Promise<string> {
  const claims = await getAppKeyClaims();
  if (claims?.kind === "teacher") return claims.teacher_key;
  const c = await cookies();
  const existing = c.get(TEACHER_COOKIE)?.value;
  if (existing) return existing;
  const key = newToken();
  c.set(TEACHER_COOKIE, key, COOKIE_OPTS);
  return key;
}

export async function setSessionCookie(token: string): Promise<void> {
  const c = await cookies();
  c.set(SESSION_COOKIE, token, COOKIE_OPTS);
}

export async function clearSessionCookie(): Promise<void> {
  const c = await cookies();
  c.delete(SESSION_COOKIE);
}

/** Bearer anahtarı veya çerezdeki token ile öğrenci oturumunu getirir. */
export async function getCurrentSession(): Promise<Session | null> {
  const claims = await getAppKeyClaims();
  if (claims?.kind === "student") return getRepo().getSessionByToken(claims.session_token);
  const c = await cookies();
  const token = c.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getRepo().getSessionByToken(token);
}
