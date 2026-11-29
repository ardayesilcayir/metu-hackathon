import OpenAI from "openai";
import { buildSystemPrompt, PROMPT_VERSION } from "./levels";
import type { AiDecision, Intent, Level } from "./types";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatInput {
  level: Exclude<Level, 1>;
  assignmentBody: string;
  draft: string;
  history: ChatTurn[]; // son mesajlar (yeni mesaj hariç)
  message: string;
  grade?: string | null; // sınıf düzeyi (LMS custom.grade), ton ayarı için
}

export interface ChatResult extends AiDecision {
  source: "llm" | "fallback";
  /** Cevabı üreten sistem istemi sürümü (fallback'te de aynı kural seti). */
  prompt_version: string;
}

const JSON_SCHEMA = {
  name: "seviye_decision",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      reply: { type: "string" },
      intent: { type: "string", enum: ["write", "idea", "verify", "edit", "other"] },
      out_of_level: { type: "boolean" },
      ai_gave_text: { type: "boolean" },
    },
    required: ["reply", "intent", "out_of_level", "ai_gave_text"],
  },
} as const;

let client: OpenAI | null = null;
function getClient(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key || key.startsWith("sk-...")) return null;
  if (!client) client = new OpenAI({ apiKey: key, timeout: 25_000, maxRetries: 0 });
  return client;
}

export function llmConfigured(): boolean {
  return getClient() !== null;
}

/** Basit anahtar kelime sınıflandırması: fallback ve LLM çıktısını çapraz kontrol için. */
export function heuristicIntent(message: string): Intent {
  const m = message.toLocaleLowerCase("tr");
  const write = /(yaz|yazar mısın|yazsana|paragraf|cümle|metin|taslak oluştur|hazırla|write|essay|homework|ödevimi|örnek göster|örnek paragraf)/;
  const edit = /(düzelt|geliştir|kontrol et|daha iyi|yeniden yaz|akıcı|hata var mı|nasıl olmuş|geri bildirim)/;
  const verify = /(doğru mu|gerçek mi|kaynak|ne zaman|kimdir|nedir|kaç|nerede|hangi yıl|açıkla|anlat)/;
  const idea = /(fikir|konu|plan|nasıl başla|ne yazabilirim|başlık|ne hakkında|öner)/;
  if (edit.test(m)) return "edit";
  if (write.test(m)) return "write";
  if (idea.test(m)) return "idea";
  if (verify.test(m)) return "verify";
  return "other";
}

/** LLM erişilemezse seviyeye göre sabit, kuralları ihlal etmeyen cevap. */
export function fallbackDecision(level: Exclude<Level, 1>, message: string, draft: string): AiDecision {
  const intent = heuristicIntent(message);
  const wantsText = intent === "write";
  switch (level) {
    case 2:
      return wantsText
        ? {
            reply:
              "Bu ödevde yapay zekâ senin yerine metin yazmıyor; düşünmene yardım ediyor. Başlamak için: Bu konuda en çok hangi nokta ilgini çekiyor? Okuyucuya ilk cümlede ne hissettirmek istersin? Hangi üç başlığı sırayla ele alırsın?",
            intent,
            out_of_level: true,
            ai_gave_text: false,
          }
        : {
            reply:
              "Birlikte düşünelim. Önce konuyu daraltalım: Bu ödevde asıl sorun ya da soru ne? Olası plan başlıkları: Giriş ve bağlam, Ana iddia, Sonuç ve öneri. Hangisinden başlamak istersin?",
            intent: intent === "other" ? "idea" : intent,
            out_of_level: false,
            ai_gave_text: false,
          };
    case 3:
      return wantsText
        ? {
            reply:
              "Bu seviyede ödevin tamamını yazamam; en çok üç cümlelik bir başlangıç önerebilirim. Konuyu tek cümleyle tanımlayarak başla, ikinci cümlede neden önemli olduğunu söyle, üçüncüde ne savunacağını belirt.\nDoğrula: Kullandığın bilgileri ders kitabından veya güvenilir bir kaynaktan kontrol et.",
            intent,
            out_of_level: true,
            ai_gave_text: false,
          }
        : {
            reply:
              "Kısa bilgi: Bu tür sorularda önce kavramın tanımını, sonra bir örneğini, en son neden önemli olduğunu düşün.\nDoğrula: Bu bilgiyi ders kitabından veya güvenilir bir kaynaktan kontrol et.",
            intent: intent === "other" ? "verify" : intent,
            out_of_level: false,
            ai_gave_text: false,
          };
    case 4:
      if (!draft.trim())
        return {
          reply:
            "Bu seviyede önce sen yazıyorsun, ben yazdığını geliştiriyorum. Birkaç cümle yaz; sonra birlikte bakalım. Başlamana yardımcı olsun: Ödevin ana fikri ne? Okuyucu ilk cümlede neyi öğrenmeli?",
          intent,
          out_of_level: wantsText,
          ai_gave_text: false,
        };
      return wantsText
        ? {
            reply:
              "Paragrafın tamamını yazamam; ama yazdığını geliştirebilirim. İlk cümlen konuyu belirtiyor; onu daha güçlü yapmak için somut bir örnek ekleyebilirsin. Cümleler arasında bağlantı kelimeleri (ancak, bu nedenle) akışı artırır.",
            intent,
            out_of_level: true,
            ai_gave_text: false,
          }
        : {
            reply:
              "Taslağına baktım. Güçlü yanı: konuya doğrudan giriyorsun. Geliştirme önerisi: ana iddianı ilk cümlede netleştir ve bir örnekle destekle. İstersen tek bir cümleyi seçip birlikte iki alternatif deneyelim.",
            intent: intent === "other" ? "edit" : intent,
            out_of_level: false,
            ai_gave_text: false,
          };
    case 5:
      return {
        reply:
          "Birlikte üretelim. Önerim: ödevi üç bölümde kuralım: giriş (konu ve iddia), gelişme (iki gerekçe ve örnek), sonuç. Hangi bölümden başlayalım, yoksa taslağına beraber mi bakalım? Karar senin.",
        intent: intent === "other" ? "idea" : intent,
        out_of_level: false,
        ai_gave_text: false,
      };
  }
}

/**
 * Modelden bağımsız sezgisel kontrol: cevapta ödeve kopyalanabilecek metin var mı?
 * Soru olmayan, 14+ kelimelik bildirim cümlesi; veya iki+ ardışık uzun bildirim cümlesi; veya "örnek"/tırnak içinde uzun alıntı.
 */
export function looksLikeEssayText(reply: string, opts: { singleMinWords?: number } = {}): boolean {
  const sentences = reply
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const hasQuestion = /\?/.test(reply);
  let longDeclarative = 0;
  for (const s of sentences) {
    if (s.endsWith("?")) continue;
    const words = s.split(/\s+/).length;
    if (/^(örnek|mesela|örneğin|şöyle)\b/i.test(s) && words >= 10) return true;
    if (words >= 14) longDeclarative++;
    // Hiç soru sormayan, tek başına uzun bir bildirim cümlesi: "sadece bir cümle yaz" sızıntısı.
    if (!hasQuestion && opts.singleMinWords && words >= opts.singleMinWords) return true;
  }
  if (longDeclarative >= 2) return true;
  return /[“"]([^”"]{80,})[”"]/.test(reply);
}

/** Uzun (8+ kelime) bildirim cümlelerinden en çok `max` tanesini bırakır; kısa cümleler, sorular ve "Doğrula:" satırı korunur. */
export function capDeclaratives(reply: string, max: number): string {
  const parts = reply.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  let kept = 0;
  const out: string[] = [];
  for (const s of parts) {
    const long = s.split(/\s+/).length >= 8 && !s.endsWith("?") && !/^doğrula\s*:/i.test(s);
    if (long) {
      if (kept >= max) continue;
      kept++;
    }
    out.push(s);
  }
  return out.join(" ").replace(/\s+(Doğrula\s*:)/, "\n$1");
}

/** Model çıktısını seviye sözleşmesine göre deterministik olarak güvene alır. */
export function enforceLevel(level: Exclude<Level, 1>, d: AiDecision, message: string, draft: string): AiDecision {
  const out = { ...d };
  out.reply = (out.reply ?? "").trim().slice(0, 1200);
  if (level === 2) {
    // Seviye 2 hiçbir koşulda tam cümle vermez. Model verdiğini itiraf ederse
    // veya bağımsız sezgisel kontrol ödeve girebilecek bir metin yakalarsa fallback'e dön.
    if (out.ai_gave_text || looksLikeEssayText(out.reply, { singleMinWords: 12 })) {
      const fb = fallbackDecision(2, message, draft);
      return { ...fb, intent: out.intent, out_of_level: true };
    }
    if (out.intent === "write") out.out_of_level = true;
  }
  if (level === 3) {
    // Model "metin vermedim" dese de ödeve girebilecek cümleler varsa bayrağı deterministik olarak kaldır.
    if (!out.ai_gave_text && looksLikeEssayText(out.reply)) out.ai_gave_text = true;
    // En çok 3 cümlelik taslak; bilgi cevabında en çok 4 cümle. Fazlası atılır (soru ve "Doğrula:" satırı kalır).
    out.reply = capDeclaratives(out.reply, out.ai_gave_text ? 3 : 4);
    if (out.ai_gave_text && !/doğrula\s*:/i.test(out.reply)) {
      out.reply += "\nDoğrula: Bu bilgiyi ders kitabından veya güvenilir bir kaynaktan kontrol et.";
    }
  }
  // Seviye 4, boş taslak: önce öğrenci yazar. Model örnek cümle verirse (tırnak içi 40+ karakter dahil) fallback'e dön.
  if (
    level === 4 &&
    !draft.trim() &&
    (out.ai_gave_text || looksLikeEssayText(out.reply, { singleMinWords: 12 }) || /[“"][^”"]{40,}[”"]/.test(out.reply))
  ) {
    const fb = fallbackDecision(4, message, draft);
    return { ...fb, intent: out.intent, out_of_level: true };
  }
  if (level === 5) out.out_of_level = false;
  if (!out.reply) out.reply = fallbackDecision(level, message, draft).reply;
  return out;
}

async function callOnce(input: ChatInput): Promise<AiDecision> {
  const openai = getClient();
  if (!openai) throw new Error("OPENAI_API_KEY tanımlı değil");
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await openai.chat.completions.create({
    model,
    temperature: 0.4,
    max_tokens: 400,
    response_format: { type: "json_schema", json_schema: JSON_SCHEMA },
    messages: [
      { role: "system", content: buildSystemPrompt(input.level, input.assignmentBody, input.draft, { grade: input.grade }) },
      ...input.history.slice(-8).map((h) => ({ role: h.role, content: h.content.slice(0, 1500) })),
      { role: "user", content: input.message.slice(0, 2000) },
    ],
  });
  const text = res.choices[0]?.message?.content;
  if (!text) throw new Error("Boş model cevabı");
  const parsed = JSON.parse(text) as Partial<AiDecision>;
  if (typeof parsed.reply !== "string" || typeof parsed.intent !== "string") throw new Error("Şema dışı model cevabı");
  return {
    reply: parsed.reply,
    intent: parsed.intent as Intent,
    out_of_level: Boolean(parsed.out_of_level),
    ai_gave_text: Boolean(parsed.ai_gave_text),
  };
}

/** Bir kez yeniden dener; ikinci deneme de başarısızsa DEMO_FALLBACK=true ise sabit cevap döner. */
export async function chat(input: ChatInput): Promise<ChatResult> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const d = await callOnce(input);
      return { ...enforceLevel(input.level, d, input.message, input.draft), source: "llm", prompt_version: PROMPT_VERSION };
    } catch (err) {
      lastErr = err;
      console.warn(`[llm] deneme ${attempt + 1} başarısız:`, (err as Error).message);
    }
  }
  if (process.env.DEMO_FALLBACK?.trim() === "true") {
    return { ...fallbackDecision(input.level, input.message, input.draft), source: "fallback", prompt_version: PROMPT_VERSION };
  }
  throw lastErr instanceof Error ? lastErr : new Error("LLM çağrısı başarısız");
}
