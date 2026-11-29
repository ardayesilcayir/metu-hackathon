import Link from "next/link";
import { buildLaunchUrl } from "@/lib/demo-lms/launch";
import { getActivity, listOutcomes } from "@/lib/demo-lms/store";
import { DEMO_STUDENTS, requireDemoRole } from "@/lib/demo-lms/users";

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

export default async function DemoLmsReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ogrenci?: string }>;
}) {
  const { id } = await params;
  const user = await requireDemoRole("instructor");
  const [activity, outcomes, query] = await Promise.all([getActivity(id), listOutcomes(id), searchParams]);

  // Etkinlik LMS'de kayıtlı değilse (ör. test betiği) gelen sonuçlardan başlık türet.
  const anyOutcome = Object.values(outcomes)[0];
  const title = activity?.title ?? (anyOutcome ? "Etkinlik" : null);
  if (!title) {
    return (
      <div className="rounded border border-slate-300 bg-white px-5 py-6 text-sm text-slate-700">
        Etkinlik bulunamadı.{" "}
        <Link href="/demo-lms/degerlendirme" className="text-sky-700 underline">
          Değerlendirme listesi
        </Link>
      </div>
    );
  }
  const launchActivity = activity ?? { resource_link_id: id, title, body: "" };

  const focused = DEMO_STUDENTS.find((s) => s.sub === query.ogrenci) ?? null;
  const focusedOutcome = focused ? (outcomes[focused.sub] ?? null) : null;
  const panelUrl = focusedOutcome
    ? await buildLaunchUrl(user, "instructor", launchActivity, { focusSession: focusedOutcome.teacher_panel.focus_session_id })
    : null;
  const base = `/demo-lms/degerlendirme/${encodeURIComponent(id)}`;

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <div className="text-xs uppercase tracking-wide text-slate-500">
          <Link href="/demo-lms/degerlendirme" className="hover:underline">
            Değerlendirme
          </Link>{" "}
          / Etkinlik
        </div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Seviye&apos;den gelen teslim sonuçları aşağıda listelenir. Not verilmez; süreç bilgisi gösterilir.
          {activity?.level != null && <> Yapay zekâ yardımı: Seviye {activity.level}.</>}
        </p>
      </div>

      <section className="rounded border border-slate-300 bg-white">
        <div className="border-b border-slate-200 px-5 py-3">
          <h2 className="text-base font-semibold text-slate-900">Öğrenciler</h2>
        </div>
        <ul className="divide-y divide-slate-200">
          {DEMO_STUDENTS.map((s) => {
            const o = outcomes[s.sub];
            const isFocused = focused?.sub === s.sub;
            return (
              <li key={s.sub} className={`px-5 py-4 ${isFocused ? "bg-sky-50" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-slate-900">{s.label}</div>
                  {o ? (
                    <Link
                      href={`${base}?ogrenci=${encodeURIComponent(s.sub)}`}
                      className="rounded bg-sky-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-800"
                    >
                      Seviye panelinde aç
                    </Link>
                  ) : (
                    <span className="text-sm text-slate-500">Teslim bekleniyor</span>
                  )}
                </div>
                {o && (
                  <div className="mt-2 space-y-2 text-sm text-slate-700">
                    <p>
                      <span className="rounded-sm bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-700">{o.status_text}</span>
                      <span className="ml-2 text-slate-500">{formatDateTime(o.submitted_at)}</span>
                    </p>
                    <p className="text-slate-600">{o.declaration}</p>
                    {o.summary_lines.length > 0 && (
                      <ul className="list-disc space-y-0.5 pl-5">
                        {o.summary_lines.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                    {o.objection && (
                      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2">
                        <span className="font-medium">Öğrencinin itirazı: </span>
                        {o.objection}
                      </p>
                    )}
                    <details className="rounded border border-slate-200">
                      <summary className="cursor-pointer px-3 py-1.5 text-slate-700">Son metin</summary>
                      <p className="whitespace-pre-wrap border-t border-slate-200 px-3 py-2 text-slate-800">{o.final_draft}</p>
                    </details>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {focused && panelUrl && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Seviye öğretmen paneli · {focused.label}</h2>
            <Link href={base} className="text-sm text-sky-700 underline">
              Kapat
            </Link>
          </div>
          <iframe
            src={panelUrl}
            title="Seviye öğretmen paneli"
            style={{ width: "100%", height: "80vh", border: "1px solid #cbd5e1", background: "#fff" }}
          />
        </section>
      )}
    </div>
  );
}
