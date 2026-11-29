import Link from "next/link";
import { listActivities, listOutcomesForUser } from "@/lib/demo-lms/store";
import { requireDemoRole } from "@/lib/demo-lms/users";

/** Öğrenci: atanmış ödevler. Öğretmen bu sayfayı görmez (kendi paneline yönlenir). */
export default async function DemoLmsAssignmentsPage() {
  const user = await requireDemoRole("learner");
  const [activities, mine] = await Promise.all([listActivities(), listOutcomesForUser(user.sub)]);
  const added = activities.filter((a) => a.added);

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <h1 className="text-lg font-semibold text-slate-900">Ödevlerim</h1>
      </div>
      <section className="rounded border border-slate-300 bg-white">
        {added.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Öğretmen henüz ödev atamadı.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {added.map((a) => {
              const done = Boolean(mine[a.resource_link_id]);
              return (
                <li key={a.resource_link_id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-slate-900">{a.title}</span>
                      {done ? (
                        <span className="rounded-sm bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800">Teslim edildi</span>
                      ) : (
                        <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-700">Bekliyor</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Yapay zekâ yardımı: Seviye {a.level}</p>
                  </div>
                  <Link
                    href={`/demo-lms/odev/${a.resource_link_id}`}
                    className="shrink-0 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {done ? "Teslimimi aç" : "Ödevi aç"}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
