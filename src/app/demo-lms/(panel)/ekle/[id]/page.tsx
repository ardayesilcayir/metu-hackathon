import Link from "next/link";
import { appUrl, buildLaunchUrl } from "@/lib/demo-lms/launch";
import { getActivity } from "@/lib/demo-lms/store";
import { requireDemoRole } from "@/lib/demo-lms/users";
import { SetupListener } from "../SetupListener";

/** Adım 2: Seviye ayar ekranı iframe içinde; `seviye:setup` mesajı gelince etkinlik derse eklenir. */
export default async function DemoLmsSetupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireDemoRole("instructor");
  const activity = await getActivity(id);
  if (!activity) {
    return (
      <div className="rounded border border-slate-300 bg-white px-5 py-6 text-sm text-slate-700">
        Etkinlik bulunamadı.{" "}
        <Link href="/demo-lms" className="text-sky-700 underline">
          Ders sayfası
        </Link>
      </div>
    );
  }

  const launchUrl = await buildLaunchUrl(user, "instructor", activity);

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <div className="text-xs uppercase tracking-wide text-slate-500">Etkinlik ekle · 2/2</div>
        <h1 className="text-lg font-semibold text-slate-900">Dış araç: Seviye</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ödev metni önceki adımdan alındı; burada yalnızca yapay zekâ yardım seviyesini
          seçersiniz. Seçim kaydedildiğinde etkinlik derse eklenir.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Etkinlik: <span className="font-medium text-slate-700">{activity.title}</span>
          {activity.added && activity.level != null && <> · şu an Seviye {activity.level}</>}
        </p>
      </div>

      <SetupListener appOrigin={appUrl()} activityId={activity.resource_link_id} />

      <iframe
        src={launchUrl}
        title="Seviye ayarları"
        style={{ width: "100%", height: 720, border: "1px solid #cbd5e1", background: "#fff" }}
      />
    </div>
  );
}
