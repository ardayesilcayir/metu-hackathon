import Link from "next/link";
import { redirect } from "next/navigation";
import { buildLaunchUrl } from "@/lib/demo-lms/launch";
import { getActivity } from "@/lib/demo-lms/store";
import { currentDemoUser } from "@/lib/demo-lms/users";

/** Öğrenci çalışma alanı. Öğretmen aynı etkinlik için değerlendirme sayfasına yönlenir. */
export default async function DemoLmsAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentDemoUser();
  if (user.role === "instructor") redirect(`/demo-lms/degerlendirme/${encodeURIComponent(id)}`);

  const activity = await getActivity(id);
  if (!activity || !activity.added) {
    return (
      <div className="rounded border border-slate-300 bg-white px-5 py-6 text-sm text-slate-700">
        {activity ? "Öğretmen bu etkinliğin seviye ayarını henüz tamamlamadı." : "Ödev bulunamadı."}{" "}
        <Link href="/demo-lms/odev" className="text-sky-700 underline">
          Ödevlerim
        </Link>
      </div>
    );
  }

  const launchUrl = await buildLaunchUrl(user, "learner", activity);

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <div className="text-xs uppercase tracking-wide text-slate-500">
          <Link href="/demo-lms/odev" className="hover:underline">
            Ödevlerim
          </Link>{" "}
          / Ödev
        </div>
        <h1 className="text-lg font-semibold text-slate-900">{activity.title}</h1>
        <p className="mt-2 max-w-prose text-sm text-slate-700">{activity.body}</p>
        {activity.level != null && (
          <p className="mt-2 text-xs text-slate-500">
            Yapay zekâ yardımı: <span className="font-medium text-slate-700">Seviye {activity.level}</span>
          </p>
        )}
      </div>

      <iframe
        src={launchUrl}
        title="Seviye çalışma alanı"
        style={{ width: "100%", height: "85vh", border: "1px solid #cbd5e1", background: "#fff" }}
      />
    </div>
  );
}
