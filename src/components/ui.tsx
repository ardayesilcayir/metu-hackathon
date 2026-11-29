import { LEVELS } from "@/lib/levels";
import type { Level } from "@/lib/types";

/** Beş çubuklu seviye merdiveni. Boyut: .ladder-md / .ladder-lg / .ladder-xl sınıflarıyla. */
export function Ladder({ level, className = "" }: { level: Level; className?: string }) {
  return (
    <span className={`ladder ${className}`} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= level ? "on" : ""} />
      ))}
    </span>
  );
}

/** Marka işareti: tam dolu merdiven + Seviye. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Ladder level={5} className="ladder-md" />
      <span className="display text-[1.2rem] font-bold tracking-tight">Seviye</span>
    </span>
  );
}

/** Seviye rozeti: merdiven + "Seviye N · Ad". Rengi seviyeye göre değişir. */
export function LevelBadge({ level, showName = true }: { level: Level; showName?: boolean }) {
  const def = LEVELS[level];
  return (
    <span className={`pill level-badge lv-${level}`} title={def.allowed}>
      <Ladder level={level} className="ladder-md" />
      <span>Seviye {level}</span>
      {showName && <span className="font-medium text-ink-2">{def.name}</span>}
    </span>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warn" | "ok";
  children: React.ReactNode;
}) {
  const cls =
    tone === "warn"
      ? "bg-warn-soft text-warn border-warn/25"
      : tone === "ok"
        ? "bg-ok-soft text-ok border-ok/25"
        : "bg-ai text-ai-ink border-accent/20";
  return (
    <div role={tone === "warn" ? "alert" : "status"} className={`notice ${cls}`}>
      {children}
    </div>
  );
}

export function PageTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-7">
      <h1 className="text-[1.75rem] sm:text-[2.25rem]">{title}</h1>
      {lead && <p className="mt-2 max-w-prose text-ink-2">{lead}</p>}
    </div>
  );
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}
