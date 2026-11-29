"use client";

import { useState } from "react";
import { LEVELS, LEVEL_LIST } from "@/lib/levels";
import type { Level } from "@/lib/types";

const HEIGHTS = ["28%", "44%", "60%", "78%", "100%"];

/**
 * Ana sayfa imzası: beş basamaklı büyük merdiven. Basamağa dokunulunca o seviyenin
 * adı ve kuralı görünür. Tek açılış hareketi: çubuklar sırayla yükselir.
 */
export function HeroLadder({ initial = 3 }: { initial?: Level }) {
  const [level, setLevel] = useState<Level>(initial);
  const def = LEVELS[level];

  return (
    <div>
      <div className="hero-ladder animate" role="group" aria-label="Beş seviye">
        {LEVEL_LIST.map((l, i) => {
          const state = l.level === level ? "on" : l.level < level ? "below" : "";
          return (
            <button
              key={l.level}
              type="button"
              className={`hero-step lv-${l.level} ${state}`}
              style={{ "--h": HEIGHTS[i], "--i": i } as React.CSSProperties}
              onMouseEnter={() => setLevel(l.level)}
              onFocus={() => setLevel(l.level)}
              onClick={() => setLevel(l.level)}
              aria-pressed={l.level === level}
              aria-label={`Seviye ${l.level}: ${l.name}`}
            >
              <span />
              <b aria-hidden>{l.level}</b>
            </button>
          );
        })}
      </div>

      <div className="mt-5 min-h-[5.5rem]" aria-live="polite">
        <div className="flex items-baseline gap-3">
          <span className="num text-[1.4rem] text-ink-3">{level}</span>
          <h2 className="text-[1.35rem] sm:text-[1.6rem]">{def.name}</h2>
        </div>
        <p className="mt-1 text-ink-2">{def.allowed}</p>
        <p className="text-sm text-ink-3">{def.limit}</p>
      </div>
    </div>
  );
}
