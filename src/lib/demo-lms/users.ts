import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { LmsRole } from "../lms/types";

/** Örnek LMS'nin sabit kullanıcıları. `sub` opak kimliktir; Seviye'ye yalnızca bu gider. */
export interface DemoUser {
  sub: string;
  label: string;
  role: LmsRole;
}

export const DEMO_USERS: DemoUser[] = [
  { sub: "t-100", label: "Öğretmen Ayşe", role: "instructor" },
  { sub: "s-201", label: "Öğrenci A", role: "learner" },
  { sub: "s-202", label: "Öğrenci B", role: "learner" },
  { sub: "s-203", label: "Öğrenci C", role: "learner" },
];

export const DEMO_TEACHER = DEMO_USERS[0];
export const DEMO_STUDENTS = DEMO_USERS.filter((u) => u.role === "learner");

export const USER_COOKIE = "demo_lms_user";

export function findDemoUser(sub: string | undefined | null): DemoUser | null {
  return DEMO_USERS.find((u) => u.sub === sub) ?? null;
}

/** Giriş sayfaları: rol seçimi ve role özel giriş. */
export const LOGIN_PATH = "/demo-lms/giris";
export function loginPathFor(role: LmsRole): string {
  return `${LOGIN_PATH}/${role === "instructor" ? "ogretmen" : "ogrenci"}`;
}

/** Çerezden geçerli kullanıcıyı okur; oturum yoksa null. */
export async function currentDemoUserOrNull(): Promise<DemoUser | null> {
  const jar = await cookies();
  return findDemoUser(jar.get(USER_COOKIE)?.value);
}

/** Çerezden geçerli kullanıcıyı okur; oturum yoksa giriş sayfasına yönlendirir. */
export async function currentDemoUser(): Promise<DemoUser> {
  const user = await currentDemoUserOrNull();
  if (!user) redirect(LOGIN_PATH);
  return user;
}

/** Her rolün ana paneli aynı adreste; içerik role göre değişir. */
export const ROLE_HOME = "/demo-lms";

/** Sayfa koruması: oturum yoksa giriş; rol uymuyorsa kullanıcıyı kendi paneline gönderir (diğer rolün ekranı hiç gösterilmez). */
export async function requireDemoRole(role: LmsRole): Promise<DemoUser> {
  const user = await currentDemoUser();
  if (user.role !== role) redirect(ROLE_HOME);
  return user;
}

/** API koruması: oturum yoksa 401, rol uymuyorsa 403; uyuyorsa kullanıcıyı döner. */
export async function requireDemoRoleApi(role: LmsRole): Promise<{ user: DemoUser } | { error: NextResponse }> {
  const user = await currentDemoUserOrNull();
  if (!user) return { error: NextResponse.json({ error: "Önce giriş yap." }, { status: 401 }) };
  if (user.role !== role) {
    const who = role === "instructor" ? "öğretmen" : "öğrenci";
    return { error: NextResponse.json({ error: `Bu işlem yalnızca ${who} rolüyle yapılabilir.` }, { status: 403 }) };
  }
  return { user };
}
