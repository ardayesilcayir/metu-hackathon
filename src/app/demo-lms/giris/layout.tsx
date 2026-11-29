import type { Metadata } from "next";
import Link from "next/link";
import { LOGIN_PATH } from "@/lib/demo-lms/users";

export const metadata: Metadata = { title: "SEVİYE · Giriş" };

/** Giriş kabuğu: panelle aynı görsel dil, kenar çubuğu yok. */
export default function DemoLmsLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-slate-100 text-slate-800" style={{ fontFamily: "system-ui, 'Segoe UI', Arial, sans-serif" }}>
      <header className="bg-slate-800 text-white">
        <div className="mx-auto flex h-12 max-w-7xl items-center px-4">
          <Link href={LOGIN_PATH} className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            <span className="inline-block h-5 w-5 rounded-sm bg-sky-500" aria-hidden />
            SEVİYE
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-10">{children}</main>
    </div>
  );
}
