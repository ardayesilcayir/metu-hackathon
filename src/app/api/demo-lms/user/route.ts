import { NextResponse } from "next/server";
import { findDemoUser, USER_COOKIE } from "@/lib/demo-lms/users";

/** Giriş: { sub } → demo_lms_user çerezi. (Örnek LMS; parola yok.) */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { sub?: unknown };
  const user = findDemoUser(typeof body.sub === "string" ? body.sub : null);
  if (!user) return NextResponse.json({ error: "Bilinmeyen kullanıcı." }, { status: 400 });
  const res = NextResponse.json({ ok: true, user });
  res.cookies.set(USER_COOKIE, user.sub, { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  return res;
}

/** Çıkış: çerezi siler. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, "", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 0 });
  return res;
}
