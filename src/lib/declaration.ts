import { LEVELS } from "./levels";
import type { Event, Intent, Level, Session, SummaryJson } from "./types";

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Olaylardan deterministik süreç özeti. LLM kullanılmaz. */
export function buildSummary(session: Session, events: Event[]): SummaryJson {
  const intents: Record<Intent, number> = { write: 0, idea: 0, verify: 0, edit: 0, other: 0 };
  let message_count = 0;
  let ai_reply_count = 0;
  let out_of_level_count = 0;
  let ai_gave_text_count = 0;
  let paste_chars = 0;
  for (const e of events) {
    if (e.type === "msg") {
      message_count++;
      if (e.intent) intents[e.intent]++;
      if (e.out_of_level) out_of_level_count++;
    } else if (e.type === "ai") {
      ai_reply_count++;
      if (e.ai_gave_text) ai_gave_text_count++;
    } else if (e.type === "paste") {
      paste_chars += Number.parseInt(e.content, 10) || 0;
    }
  }
  return {
    message_count,
    ai_reply_count,
    intents,
    out_of_level_count,
    ai_gave_text_count,
    final_word_count: wordCount(session.draft),
    revision_count: session.revision_count,
    paste_chars,
    ai_used: message_count > 0,
  };
}

function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}

/**
 * Etik beyan; sabit şablonla, hüküm bildirmeyen dille üretilir.
 * Aynı olay örüntüsü her zaman aynı türde beyana dönüşür.
 */
export function buildDeclaration(level: Level, s: SummaryJson): string {
  const lvl = LEVELS[level];
  const parts: string[] = [];
  parts.push(`Bu ödev “${lvl.name}” seviyesinde (Seviye ${level}) açıldı.`);

  if (level === 1 || !s.ai_used) {
    parts.push("Bu ödevde yapay zekâ kullanmadım; metni kendim yazdım.");
  } else {
    const uses: string[] = [];
    if (s.intents.idea > 0) uses.push("fikir ve plan geliştirmek");
    if (s.intents.verify > 0) uses.push("bilgi sorgulamak ve doğrulamak");
    if (s.intents.edit > 0) uses.push("yazdığımı geliştirmek");
    if (s.intents.write > 0 && level === 5) uses.push("birlikte taslak üretmek");
    if (uses.length > 0) parts.push(`Bu ödevde yapay zekâyı ${uses.join(", ")} için kullandım.`);
    else parts.push("Bu ödevde yapay zekâ ile kısa bir sohbet yaptım.");

    parts.push(`Toplam ${s.message_count} mesaj yazdım.`);

    if (s.out_of_level_count > 0) {
      parts.push(
        `${s.out_of_level_count} kez seçilen seviyenin dışında bir yardım (hazır metin) istedim; seviye buna izin vermedi.`,
      );
    } else if (s.intents.write > 0 && level === 5) {
      parts.push(`${s.intents.write} kez taslak metin istedim; bu seviyede buna izin vardı.`);
    }

    if (s.ai_gave_text_count > 0) {
      parts.push(
        `Yapay zekâ ${s.ai_gave_text_count} ${plural(s.ai_gave_text_count, "kez", "kez")} kısa metin önerisi sundu; teslim edilen metnin son hâlini ben düzenledim.`,
      );
    } else {
      parts.push("Teslim edilen metni kendim yazdım ve düzenledim.");
    }
  }

  if (s.paste_chars > 0) parts.push(`Taslağa dışarıdan toplam ${s.paste_chars} karakter yapıştırıldı.`);
  if (s.revision_count > 0) parts.push(`Taslağımı yaklaşık ${s.revision_count} kez değiştirdim.`);
  parts.push(`Son metin ${s.final_word_count} kelime.`);
  return parts.join(" ");
}

/** Öğretmen listesi için kısa süreç cümlesi. */
export function shortProcessLine(s: SummaryJson): string {
  if (!s.ai_used) return "AI’ya mesaj yazmadı.";
  const bits: string[] = [];
  if (s.intents.idea) bits.push(`${s.intents.idea} fikir`);
  if (s.intents.verify) bits.push(`${s.intents.verify} sorgulama`);
  if (s.intents.edit) bits.push(`${s.intents.edit} düzenleme`);
  if (s.intents.write) bits.push(`${s.intents.write} hazır metin isteği`);
  const base = `${s.message_count} mesaj` + (bits.length ? ` (${bits.join(", ")})` : "");
  return s.out_of_level_count > 0 ? `${base}; ${s.out_of_level_count} seviye dışı istek.` : `${base}.`;
}

/** Teslim için gereken en az kelime sayısı. */
export const MIN_WORDS = 20;
