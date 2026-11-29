import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentDemoUserOrNull, DEMO_USERS, LOGIN_PATH, ROLE_HOME } from "@/lib/demo-lms/users";
import { LoginButton } from "./LoginButton";

const ROLE_BY_SLUG = { ogretmen: "instructor", ogrenci: "learner" } as const;

/** Role özel giriş sayfası: o rolün kullanıcıları listelenir (örnek LMS; parola yok). */
export default async function DemoLmsRoleLoginPage({ params }: { params: Promise<{ rol: string }> }) {
  const { rol } = await params;
  const role = ROLE_BY_SLUG[rol as keyof typeof ROLE_BY_SLUG];
  if (!role) notFound();
  if (await currentDemoUserOrNull()) redirect(ROLE_HOME);

  const users = DEMO_USERS.filter((u) => u.role === role);
  const title = role === "instructor" ? "Öğretmen girişi" : "Öğrenci girişi";

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <div className="text-xs uppercase tracking-wide text-slate-500">
          <Link href={LOGIN_PATH} className="hover:underline">
            Giriş
          </Link>{" "}
          / {title}
        </div>
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">Demo ortamında parola yoktur; hesabınızı seçerek girin.</p>
      </div>
      <ul className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
        {users.map((u) => (
          <li key={u.sub} className="flex items-center justify-between px-5 py-3">
            <span className="font-medium text-slate-900">{u.label}</span>
            <LoginButton sub={u.sub} home={ROLE_HOME} />
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-500">
        Yanlış rol mü?{" "}
        <Link href={LOGIN_PATH} className="text-sky-700 underline">
          Rol seçimine dön
        </Link>
      </p>
    </div>
  );
}
