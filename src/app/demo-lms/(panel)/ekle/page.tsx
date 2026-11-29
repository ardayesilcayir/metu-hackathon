import { requireDemoRole } from "@/lib/demo-lms/users";
import { DEFAULT_ACTIVITY_BODY, DEFAULT_ACTIVITY_TITLE } from "@/lib/demo-lms/store";
import { AddActivityForm } from "./AddActivityForm";

/** Adım 1 (LMS tarafı): etkinlik başlığı ve ödev açıklaması. Adım 2 /demo-lms/ekle/[id] içinde Seviye ayarı. */
export default async function DemoLmsAddActivityPage() {
  await requireDemoRole("instructor");

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-300 bg-white px-5 py-4">
        <div className="text-xs uppercase tracking-wide text-slate-500">Etkinlik ekle · 1/2</div>
        <h1 className="text-lg font-semibold text-slate-900">Dış araç: Seviye</h1>
        <p className="mt-1 text-sm text-slate-600">
          Önce etkinliğin başlığını ve ödev açıklamasını girin. Sonraki adımda Seviye ekranı açılır ve yapay zekâ
          yardım seviyesini seçersiniz.
        </p>
      </div>
      <AddActivityForm defaultTitle={DEFAULT_ACTIVITY_TITLE} defaultBody={DEFAULT_ACTIVITY_BODY} />
    </div>
  );
}
