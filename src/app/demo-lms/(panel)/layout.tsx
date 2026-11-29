import type { Metadata } from "next";
import Link from "next/link";
import { currentDemoUser, LOGIN_PATH, ROLE_HOME } from "@/lib/demo-lms/users";
import { LogoutButton } from "./LogoutButton";

export const metadata: Metadata = { title: "SEVİYE" };

/** Menü role göre: her rol yalnızca kendi işlerini görür. */
const NAV_BY_ROLE = {
  instructor: [
    { href: "/demo-lms", label: "Ders sayfası" },
    { href: "/demo-lms/ekle", label: "Etkinlik ekle" },
    { href: "/demo-lms/degerlendirme", label: "Değerlendirme" },
  ],
  learner: [
    { href: "/demo-lms", label: "Ders sayfası" },
    { href: "/demo-lms/odev", label: "Ödevlerim" },
    { href: "/demo-lms/teslimlerim", label: "Teslimlerim" },
  ],
} as const;

/**
 * Örnek LMS panel kabuğu (giriş gerektirir): uyarı şeridi, koyu üstbilgi, gri-mavi kenar çubuğu, beyaz içerik.
 * Oturum yoksa currentDemoUser giriş sayfasına yönlendirir. Seviye'den bilerek farklı görünür.
 */
export default async function DemoLmsPanelLayout({ children }: { children: React.ReactNode }) {
  const user = await currentDemoUser();
  const nav = NAV_BY_ROLE[user.role];
  const roleLabel = user.role === "instructor" ? "Öğretmen" : "Öğrenci";
  return (
    <div className="min-h-full bg-slate-100 text-slate-800" style={{ fontFamily: "system-ui, 'Segoe UI', Arial, sans-serif" }}>
      <header className="bg-slate-800 text-white">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4">
          <Link href={ROLE_HOME} className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            <span className="inline-block h-5 w-5 rounded-sm bg-sky-500" aria-hidden />
            SEVİYE
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300">
              {user.label} · {roleLabel}
            </span>
            <LogoutButton loginPath={LOGIN_PATH} />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="rounded border border-slate-300 bg-slate-200">
            <nav className="py-1" aria-label={`${roleLabel} menüsü`}>
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="block px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-300">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <nav className="mb-4 flex gap-3 text-sm md:hidden" aria-label={`${roleLabel} menüsü`}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="text-sky-700 underline">
                {n.label}
              </Link>
            ))}
          </nav>
          {children}
        </main>
      </div>
    </div>
  );
}
