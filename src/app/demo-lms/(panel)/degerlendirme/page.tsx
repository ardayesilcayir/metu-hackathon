import Link from "next/link";
import { getDemoStore } from "@/lib/demo-lms/store";
import { DEMO_STUDENTS, requireDemoRole } from "@/lib/demo-lms/users";

/** Değerlendirme listesi: etkinlik başına teslim sayısı. */
export default async function DemoLmsReviewListPage() {
  await requireDemoRole("instructor");
  const store = await getDemoStore();

  const added = store.activities.filter((a) => a.added);
  const count = (rl: string) => Object.keys(store.outcomes).filter((k) => k.startsWith(rl + "|")).length;

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <h1 className="text-lg font-semibold text-slate-900">Değerlendirme</h1>
        <p className="mt-1 text-sm text-slate-600">Seviye&apos;den gelen teslim sonuçları etkinlik bazında listelenir. Not verilmez.</p>
      </div>
      <section className="rounded border border-slate-300 bg-white">
        {added.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Henüz değerlendirilecek etkinlik yok.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {added.map((a) => (
              <li key={a.resource_link_id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900">{a.title}</div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Seviye {a.level} · {count(a.resource_link_id)}/{DEMO_STUDENTS.length} teslim
                  </p>
                </div>
                <Link
                  href={`/demo-lms/degerlendirme/${a.resource_link_id}`}
                  className="shrink-0 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Teslimleri gör
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
