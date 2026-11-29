import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { OutcomePayload } from "../lms/types";

/**
 * Örnek LMS'nin kendi küçük deposu (.data/demo-lms.json).
 * Seviye'nin veritabanından (src/lib/db) tamamen bağımsızdır: bu dosya "LMS tarafı"dır.
 * Bir derste birden çok etkinlik olabilir; her etkinliğin kendi resource_link_id'si vardır.
 */

export interface DemoActivity {
  resource_link_id: string;
  title: string;
  body: string;
  /** Seviye ayarı tamamlandı mı (öğretmen seviyeyi seçti). */
  added: boolean;
  level: number | null;
  created_at: string;
}

export type StoredOutcome = OutcomePayload & { received_at: string };

export interface DemoLmsStore {
  activities: DemoActivity[];
  /** Anahtar: `${resource_link_id}|${user_sub}` */
  outcomes: Record<string, StoredOutcome>;
}

export const DEFAULT_ACTIVITY_TITLE = "Deneme: Yapay zekâ ve okul hayatı";
export const DEFAULT_ACTIVITY_BODY =
  "Yapay zekânın okul hayatına etkilerini anlatan 150–200 kelimelik bir görüş yazısı yazın. Kendi deneyiminizden en az bir örnek verin.";

function defaults(): DemoLmsStore {
  return { activities: [], outcomes: {} };
}

export function outcomeKey(resourceLinkId: string, userSub: string): string {
  return `${resourceLinkId}|${userSub}`;
}

const FILE = path.join(process.cwd(), ".data", "demo-lms.json");

// Route handler'lar ve sayfalar ayrı modül grafiklerinde çalışabilir; tek kuyruk/önbellek için globalThis.
declare global {
  var __demoLmsState: { queue: Promise<unknown>; cache: DemoLmsStore | null } | undefined;
}
const state = (globalThis.__demoLmsState ??= { queue: Promise.resolve(), cache: null });

async function load(): Promise<DemoLmsStore> {
  if (state.cache) return state.cache;
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<DemoLmsStore>;
    state.cache = {
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      outcomes: parsed.outcomes ?? {},
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") state.cache = defaults();
    else throw new Error("Örnek LMS deposu okunamadı", { cause: err });
  }
  return state.cache!;
}

async function save(store: DemoLmsStore): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const json = JSON.stringify(store, null, 2);
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, json, "utf8");
  // OneDrive / antivirüs dosyayı kısa süre kilitleyebilir (EPERM/EBUSY): birkaç kez dene, sonra doğrudan yaz.
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await fs.rename(tmp, FILE);
      return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") throw new Error("Örnek LMS deposu yazılamadı", { cause: err });
      await new Promise((r) => setTimeout(r, 50 * (attempt + 1)));
    }
  }
  try {
    await fs.writeFile(FILE, json, "utf8");
    await fs.rm(tmp, { force: true });
  } catch (err) {
    throw new Error("Örnek LMS deposu yazılamadı", { cause: err });
  }
}

function write<T>(fn: (s: DemoLmsStore) => T): Promise<T> {
  const run = state.queue.then(async () => {
    const store = await load();
    const out = fn(store);
    await save(store);
    return out;
  });
  state.queue = run.catch(() => undefined);
  return run;
}

async function read<T>(fn: (s: DemoLmsStore) => T): Promise<T> {
  await state.queue;
  return fn(await load());
}

export function getDemoStore(): Promise<DemoLmsStore> {
  return read((s) => structuredClone(s));
}

export function listActivities(): Promise<DemoActivity[]> {
  return read((s) => s.activities.map((a) => ({ ...a })));
}

export function getActivity(resourceLinkId: string): Promise<DemoActivity | null> {
  return read((s) => {
    const a = s.activities.find((x) => x.resource_link_id === resourceLinkId);
    return a ? { ...a } : null;
  });
}

/** Yeni etkinlik oluşturur (LMS tarafı: başlık + açıklama). Seviye ayarı henüz yapılmamıştır. */
export function createActivity(input: { title: string; body: string }): Promise<DemoActivity> {
  return write((s) => {
    const activity: DemoActivity = {
      resource_link_id: "rl-" + randomBytes(5).toString("hex"),
      title: input.title.trim().slice(0, 200) || DEFAULT_ACTIVITY_TITLE,
      body: input.body.trim().slice(0, 5000) || DEFAULT_ACTIVITY_BODY,
      added: false,
      level: null,
      created_at: new Date().toISOString(),
    };
    s.activities.push(activity);
    return { ...activity };
  });
}

export function updateActivity(
  resourceLinkId: string,
  patch: Partial<Pick<DemoActivity, "added" | "level" | "title" | "body">>,
): Promise<DemoActivity | null> {
  return write((s) => {
    const a = s.activities.find((x) => x.resource_link_id === resourceLinkId);
    if (!a) return null;
    Object.assign(a, patch);
    return { ...a };
  });
}

export function deleteActivity(resourceLinkId: string): Promise<boolean> {
  return write((s) => {
    const before = s.activities.length;
    const outcomesBefore = Object.keys(s.outcomes).length;
    s.activities = s.activities.filter((x) => x.resource_link_id !== resourceLinkId);
    for (const k of Object.keys(s.outcomes)) if (k.startsWith(resourceLinkId + "|")) delete s.outcomes[k];
    // Etkinlik kayıtlı olmasa bile (ör. test betiği) yalnızca sonuçları gelmişse silinmiş sayılır.
    return s.activities.length < before || Object.keys(s.outcomes).length < outcomesBefore;
  });
}

export function saveOutcome(outcome: OutcomePayload, received_at: string): Promise<StoredOutcome> {
  return write((s) => {
    const stored: StoredOutcome = { ...outcome, received_at };
    s.outcomes[outcomeKey(outcome.resource_link_id, outcome.user_sub)] = stored;
    return stored;
  });
}

export function getOutcome(resourceLinkId: string, userSub: string): Promise<StoredOutcome | null> {
  return read((s) => s.outcomes[outcomeKey(resourceLinkId, userSub)] ?? null);
}

/** Bir etkinliğe gelen tüm sonuçlar: user_sub → sonuç. */
export function listOutcomes(resourceLinkId: string): Promise<Record<string, StoredOutcome>> {
  return read((s) => {
    const out: Record<string, StoredOutcome> = {};
    for (const [k, v] of Object.entries(s.outcomes)) if (k.startsWith(resourceLinkId + "|")) out[v.user_sub] = v;
    return out;
  });
}

/** Bir öğrencinin tüm etkinliklerdeki sonuçları: resource_link_id → sonuç. */
export function listOutcomesForUser(userSub: string): Promise<Record<string, StoredOutcome>> {
  return read((s) => {
    const out: Record<string, StoredOutcome> = {};
    for (const v of Object.values(s.outcomes)) if (v.user_sub === userSub) out[v.resource_link_id] = v;
    return out;
  });
}

export function resetDemoStore(): Promise<DemoLmsStore> {
  return write((s) => {
    const d = defaults();
    s.activities = d.activities;
    s.outcomes = d.outcomes;
    return structuredClone(s);
  });
}
