import Link from "next/link";
import { getDemoStore, listOutcomesForUser } from "@/lib/demo-lms/store";
import { requireDemoRole } from "@/lib/demo-lms/users";

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

/** Öğrenci: teslimlerim ve geri bildirim (LMS'ye dönen beyan + süreç özeti). */
export default async function DemoLmsMySubmissionsPage() {
  const user = await requireDemoRole("learner");
  const [store, mine] = await Promise.all([getDemoStore(), listOutcomesForUser(user.sub)]);
  const items = store.activities
    .filter((a) => a.added && mine[a.resource_link_id])
    .map((a) => ({ activity: a, outcome: mine[a.resource_link_id] }));

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <h1 className="text-lg font-semibold text-slate-900">Teslimlerim</h1>
        <p className="mt-1 text-sm text-slate-600">
          Teslim ettiğin ödevler ve Seviye&apos;nin ürettiği süreç özeti. Not verilmez; öğretmenin değerlendirmesi beklenir.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded border border-slate-300 bg-white px-5 py-6 text-sm text-slate-500">
          Henüz teslim ettiğin ödev yok.{" "}
          <Link href="/demo-lms/odev" className="text-sky-700 underline">
            Ödevlerim
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map(({ activity, outcome }) => (
            <li key={activity.resource_link_id} id={activity.resource_link_id} className="rounded border border-slate-300 bg-white px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium text-slate-900">{activity.title}</div>
                <Link
                  href={`/demo-lms/odev/${activity.resource_link_id}`}
                  className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Teslimimi aç
                </Link>
              </div>
              <p className="mt-2 text-sm">
                <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-700">{outcome.status_text}</span>
                <span className="ml-2 text-slate-500">{formatDateTime(outcome.submitted_at)}</span>
              </p>
              <div className="mt-3 text-sm text-slate-700">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Etik beyanım</div>
                <p className="mt-1 text-slate-600">{outcome.declaration}</p>
              </div>
              {outcome.summary_lines.length > 0 && (
                <div className="mt-3 text-sm text-slate-700">
                  <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Süreç özeti</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">
                    {outcome.summary_lines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              {outcome.objection && (
                <p className="mt-3 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                  <span className="font-medium">Notum: </span>
                  {outcome.objection}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
