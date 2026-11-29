import Link from "next/link";
import { HeroLadder } from "@/components/HeroLadder";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_auto] lg:gap-x-16 lg:gap-y-6">
        <h1 className="max-w-[16ch] text-[2.35rem] leading-[1.05] sm:text-[3.25rem] lg:self-end">
          Öğretmen seviyeyi seçer. Yapay zekâ o kadar yardım eder.
        </h1>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-end">
          <HeroLadder />
        </div>

        <div className="lg:col-start-1">
          <p className="max-w-[46ch] text-[1.0625rem] text-ink-2">
            Seviye, dersteki bir ödeve eklenen etkinliktir: öğretmen beş seviyeden birini seçer, öğrenci
            aynı sınırlar içinde yazar, süreç teslimde görünür olur. Kimseyi yakalamaz; izinli kullanımı baştan tanımlar.
          </p>

          <div className="mt-8 flex flex-col items-start gap-3">
            <Link href="/demo-lms" className="btn btn-primary">
              Demoyu dene
            </Link>
            <p className="text-sm text-ink-3">Örnek derste öğretmen ve öğrenci olarak gez.</p>
          </div>

          <div className="mt-8 border-t border-line pt-5 text-sm text-ink-2">
            <span className="text-ink-3">Sınıf koduyla kullanım: </span>
            <Link href="/ogretmen" className="font-semibold text-ink underline decoration-line-2 hover:decoration-accent">
              Öğretmenim
            </Link>
            <span className="mx-2 text-ink-3">veya</span>
            <Link href="/katil" className="font-semibold text-ink underline decoration-line-2 hover:decoration-accent">
              Öğrenciyim
            </Link>
          </div>
        </div>
      </section>

      <p className="mt-14 max-w-prose text-sm text-ink-3 sm:hidden">AI aynı. Öğretmenin pedagojik tercihi farklı.</p>
    </div>
  );
}
