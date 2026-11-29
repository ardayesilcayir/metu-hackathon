import { authHeaders } from "@/lib/client-key";
import type { Event, Level, Session, Submission, SummaryJson } from "@/lib/types";

/** /api/sessions/me cevabı. Token asla istemciye gelmez. */
export interface MeResponse {
  session: Omit<Session, "token">;
  assignment: { id: string; code: string | null; body: string; level: Level };
  events: Event[];
  submission: Submission | null;
}

export interface PreviewResponse {
  summary: SummaryJson;
  declaration: string;
  min_words: number;
  word_count: number;
}

export interface ChatResponse {
  reply: string;
  intent: string;
  out_of_level: boolean;
  ai_gave_text: boolean;
  source?: string;
  stored?: boolean;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** JSON isteği; API'nin Türkçe {error} mesajını hata olarak fırlatır. */
export async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init?.method ?? "GET",
      headers: authHeaders(init?.body !== undefined ? { "content-type": "application/json" } : {}),
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new HttpError(0, "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new HttpError(res.status, data.error ?? "Beklenmeyen bir sorun oldu. Lütfen tekrar dene.");
  return data;
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Beklenmeyen bir sorun oldu. Lütfen tekrar dene.";
}

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
