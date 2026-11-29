"use client";

import { LEVELS, LEVEL_LIST } from "@/lib/levels";
import type { Level } from "@/lib/types";

const HEIGHTS = ["22%", "40%", "58%", "78%", "100%"];

/** Beş seviyelik kadran: basamaklar yan yana, seçili seviyenin kuralı altta. Yeni ödev formu ve LMS ayar ekranı ortak kullanır. */
export function LevelPicker({ value, onChange }: { value: Level | null; onChange: (level: Level) => void }) {
  const def = value ? LEVELS[value] : null;
  return (
    <fieldset>
      <legend className="font-semibold">Yapay zekâ seviyesi</legend>
      <p className="mt-0.5 text-sm text-ink-3">Bu ödevde yapay zekânın ne yapabileceğini belirler.</p>

      <div className="dial mt-4" role="radiogroup" aria-label="Yapay zekâ seviyesi">
        {LEVEL_LIST.map((l, i) => {
          const selected = value === l.level;
          const below = value !== null && l.level < value;
          return (
            <label
              key={l.level}
              className={`dial-step lv-${l.level} ${selected ? "on" : below ? "below" : ""}`}
              style={{ "--h": HEIGHTS[i] } as React.CSSProperties}
            >
              <input
                type="radio"
                name="level"
                value={l.level}
                checked={selected}
                onChange={() => onChange(l.level)}
                className="sr-only"
                aria-label={`Seviye ${l.level}: ${l.name}`}
              />
              <span className="dial-bar" aria-hidden />
              <span className="dial-num" aria-hidden>
                {l.level}
              </span>
              <span className="dial-short" aria-hidden>
                {l.short}
              </span>
            </label>
          );
        })}
      </div>

      <div className="sheet mt-3 min-h-[6.5rem] px-4 py-3" aria-live="polite">
        {def ? (
          <>
            <div className="font-semibold">
              <span className="num mr-2 text-ink-3">{def.level}</span>
              {def.name}
            </div>
            <div className="mt-1 text-sm text-ink-2">{def.allowed}</div>
            <div className="text-sm text-ink-3">{def.limit}</div>
          </>
        ) : (
          <p className="text-sm text-ink-3">Bir basamak seç. Seviye yükseldikçe yapay zekâ daha çok yardım eder.</p>
        )}
      </div>
    </fieldset>
  );
}
