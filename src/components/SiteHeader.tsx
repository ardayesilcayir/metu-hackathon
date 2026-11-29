"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/ui";

/** Kök üstbilgi. LMS içinde gömülü ekranlarda ve örnek LMS'de basılmaz. */
export function SiteHeader() {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/embed") || pathname.startsWith("/demo-lms")) return null;

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="rounded-md text-ink">
          <Wordmark />
        </Link>
        <span className="hidden text-sm text-ink-3 sm:block">AI aynı. Öğretmenin pedagojik tercihi farklı.</span>
      </div>
    </header>
  );
}
