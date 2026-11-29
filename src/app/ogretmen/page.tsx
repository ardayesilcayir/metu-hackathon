import Link from "next/link";
import { Suspense } from "react";
import { LevelBadge, PageTitle, formatDate } from "@/components/ui";
import { getTeacherKey } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import type { Assignment } from "@/lib/types";

export const metadata = { title: "Ödevlerim" };

function excerpt(text: string, max = 80): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
}

export default function TeacherHome() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Ödevlerim" lead="Açtığın ödevler ve sınıf ekranları." />
        <Link href="/ogretmen/yeni" className="btn btn-primary">
          Yeni ödev aç
        </Link>
      </div>
      <Suspense fallback={<p className="text-ink-2">Yükleniyor…</p>}>
        <AssignmentList />
      </Suspense>
    </div>
  );
}

async function AssignmentList() {
  const key = await getTeacherKey();
  let assignments: Assignment[] = [];
  let loadError = false;
  if (key) {
    try {
      assignments = await getRepo().listAssignmentsByTeacher(key);
    } catch {
      loadError = true;
    }
  }

  return (
    <>
      {loadError && (
        <div className="card p-4 text-sm text-ink-2">Ödevler şu anda yüklenemiyor. Lütfen sayfayı yenile.</div>
      )}

      {!loadError && assignments.length === 0 && (
        <div className="card p-6 sm:p-8">
          <h2 className="text-lg font-bold">Henüz ödev yok</h2>
          <p className="mt-1 max-w-prose text-ink-2">
            İlk ödevini aç: ödev metnini yaz, yapay zekânın ne kadar yardım edeceğini seç. Sınıf kodu hemen oluşur.
          </p>
          <Link href="/ogretmen/yeni" className="btn btn-secondary mt-4">
            İlk ödevi aç
          </Link>
        </div>
      )}

      {!loadError && assignments.length > 0 && (
        <ul className="card divide-y divide-line">
          {assignments.map((a) => (
            <li key={a.id}>
              <Link
                href={`/ogretmen/odev/${a.id}`}
                className="flex flex-col gap-2 p-4 hover:bg-paper-2/60 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-ink">{excerpt(a.body)}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
                    <span>
                      Kod <span className="code text-ink-2">{a.code}</span>
                    </span>
                    <span>{formatDate(a.created_at)}</span>
                  </div>
                </div>
                <div className="shrink-0">
                  <LevelBadge level={a.level} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
