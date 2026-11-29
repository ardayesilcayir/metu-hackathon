import Link from "next/link";
import { redirect } from "next/navigation";
import { currentDemoUserOrNull, loginPathFor, ROLE_HOME } from "@/lib/demo-lms/users";

/** Rol seçimi: öğretmen ve öğrenci ayrı sayfalardan giriş yapar. */
export default async function DemoLmsLoginPage() {
  if (await currentDemoUserOrNull()) redirect(ROLE_HOME);

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <h1 className="text-xl font-semibold text-slate-900">Giriş</h1>
        <p className="mt-1 text-sm text-slate-600">Rolünüzü seçin. Öğretmen ve öğrenci panelleri ayrı girişlerle açılır.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={loginPathFor("instructor")} className="rounded border border-slate-300 bg-white px-5 py-6 hover:border-sky-500 hover:bg-sky-50">
          <div className="text-base font-semibold text-slate-900">Öğretmen girişi</div>
          <p className="mt-1 text-sm text-slate-600">Etkinlik ekle, teslimleri gör, değerlendir.</p>
        </Link>
        <Link href={loginPathFor("learner")} className="rounded border border-slate-300 bg-white px-5 py-6 hover:border-sky-500 hover:bg-sky-50">
          <div className="text-base font-semibold text-slate-900">Öğrenci girişi</div>
          <p className="mt-1 text-sm text-slate-600">Ödevlerini aç, çalış, teslim et, geri bildirimini gör.</p>
        </Link>
      </div>
    </div>
  );
}
