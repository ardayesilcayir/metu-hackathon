import Link from "next/link";
import { getDemoStore, listOutcomesForUser, type DemoActivity } from "@/lib/demo-lms/store";
import { currentDemoUser, DEMO_STUDENTS, type DemoUser } from "@/lib/demo-lms/users";
import { DeleteActivityButton } from "./DeleteActivityButton";

/** Giriş sonrası ana panel: içerik role göre, diğer rolün işlemleri hiç gösterilmez. */
export default async function DemoLmsHomePage() {
  const user = await currentDemoUser();
  return user.role === "instructor" ? <TeacherHome /> : <StudentHome user={user} />;
}

function LevelChip({ a }: { a: DemoActivity }) {
  return a.added && a.level != null ? (
    <span className="rounded-full border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800">Seviye {a.level}</span>
  ) : (
    <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
      Seviye ayarı bekliyor
    </span>
  );
}

/* ---------------- Öğretmen paneli: ders / etkinlik yönetimi, teslimler, değerlendirme ---------------- */

async function TeacherHome() {
  const store = await getDemoStore();
  const activities = store.activities;
  const submitted = (rl: string) => Object.keys(store.outcomes).filter((k) => k.startsWith(rl + "|")).length;

  return (
    <div className="space-y-6">
      <section className="rounded border border-slate-300 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="text-base font-semibold text-slate-900">Etkinlikler</h2>
          <Link href="/demo-lms/ekle" className="rounded bg-sky-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-800">
            Etkinlik ekle: Seviye
          </Link>
        </div>

        {activities.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Bu derste henüz etkinlik yok.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {activities.map((a) => (
              <li key={a.resource_link_id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600">
                      Dış araç
                    </span>
                    <span className="font-medium text-slate-900">{a.title}</span>
                    <LevelChip a={a} />
                  </div>
                  <p className="mt-1 max-w-prose text-sm text-slate-600">{a.body}</p>
                  {a.added && (
                    <p className="mt-1 text-xs text-slate-500">
                      Teslim: {submitted(a.resource_link_id)}/{DEMO_STUDENTS.length}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2 text-sm">
                  {a.added ? (
                    <>
                      <Link
                        href={`/demo-lms/degerlendirme/${a.resource_link_id}`}
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                      >
                        Değerlendirme
                      </Link>
                      <Link
                        href={`/demo-lms/ekle/${a.resource_link_id}`}
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                      >
                        Seviyeyi değiştir
                      </Link>
                    </>
                  ) : (
                    <Link
                      href={`/demo-lms/ekle/${a.resource_link_id}`}
                      className="rounded bg-sky-700 px-3 py-1.5 font-medium text-white hover:bg-sky-800"
                    >
                      Seviye ayarını tamamla
                    </Link>
                  )}
                  <DeleteActivityButton id={a.resource_link_id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------------- Öğrenci paneli: atanmış ödevler, çalışma / teslim, geri bildirim ---------------- */

async function StudentHome({ user }: { user: DemoUser }) {
  const [store, mine] = await Promise.all([getDemoStore(), listOutcomesForUser(user.sub)]);
  const assigned = store.activities.filter((a) => a.added);
  const pending = assigned.filter((a) => !mine[a.resource_link_id]);
  const done = assigned.filter((a) => mine[a.resource_link_id]);

  return (
    <div className="space-y-6">
      <section className="rounded border border-slate-300 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="text-base font-semibold text-slate-900">Ödevlerim</h2>
          <span className="text-xs text-slate-500">
            {pending.length} bekleyen · {done.length} teslim edildi
          </span>
        </div>
        {assigned.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Bu derste henüz atanmış ödev yok.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {assigned.map((a) => {
              const o = mine[a.resource_link_id];
              return (
                <li key={a.resource_link_id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-slate-900">{a.title}</span>
                      <LevelChip a={a} />
                      {o ? (
                        <span className="rounded-sm bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800">Teslim edildi</span>
                      ) : (
                        <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-700">Bekliyor</span>
                      )}
                    </div>
                    <p className="mt-1 max-w-prose text-sm text-slate-600">{a.body}</p>
                  </div>
                  <div className="flex shrink-0 gap-2 text-sm">
                    {o ? (
                      <Link
                        href={`/demo-lms/teslimlerim#${a.resource_link_id}`}
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                      >
                        Geri bildirimi gör
                      </Link>
                    ) : (
                      <Link
                        href={`/demo-lms/odev/${a.resource_link_id}`}
                        className="rounded bg-sky-700 px-3 py-1.5 font-medium text-white hover:bg-sky-800"
                      >
                        Çalışmaya başla
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
