export type Level = 1 | 2 | 3 | 4 | 5;
export type Intent = "write" | "idea" | "verify" | "edit" | "other";
export type EventType = "msg" | "ai" | "draft" | "submit" | "objection" | "paste";
export type SessionStatus = "working" | "submitted";

export interface Assignment {
  id: string;
  teacher_key: string;
  body: string;
  level: Level;
  /** Kod + rumuz akışı için sınıf kodu. LMS'den açılan ödevlerde null. */
  code: string | null;
  created_at: string;
  // LMS bağlantısı (yalnızca LMS'den açılan ödevlerde dolu)
  platform?: string | null;
  deployment_id?: string | null;
  context_id?: string | null;
  resource_link_id?: string | null;
  resource_title?: string | null;
  lms_return_url?: string | null;
  /** Sınıf düzeyi (LMS custom.grade); ton ayarı için. */
  grade?: string | null;
}

export interface Session {
  id: string;
  assignment_id: string;
  token: string;
  nickname: string;
  /** LMS kullanıcı kimliği (opak). Kod + rumuz akışında null. */
  lms_user_sub?: string | null;
  draft: string;
  first_draft: string;
  revision_count: number;
  status: SessionStatus;
  consent_at: string | null;
  created_at: string;
}

export interface Event {
  id: string;
  session_id: string;
  type: EventType;
  content: string;
  intent: Intent | null;
  out_of_level: boolean;
  ai_gave_text: boolean;
  created_at: string;
  /** Yalnızca "ai" olaylarında: cevabı üreten sistem istemi sürümü. */
  prompt_version?: string | null;
}

export interface SummaryJson {
  message_count: number;
  ai_reply_count: number;
  intents: Record<Intent, number>;
  out_of_level_count: number;
  ai_gave_text_count: number;
  final_word_count: number;
  revision_count: number;
  paste_chars: number;
  ai_used: boolean;
}

export interface Submission {
  session_id: string;
  final_draft: string;
  declaration: string;
  summary_json: SummaryJson;
  objection: string | null;
  submitted_at: string;
  /** LMS'ye sonuç iletimi: none = LMS ödevi değil. */
  lms_outcome_status?: "sent" | "failed" | "none" | null;
  lms_outcome_error?: string | null;
  lms_outcome_at?: string | null;
}

/** Modelin döndürmek zorunda olduğu tek JSON şeması. */
export interface AiDecision {
  reply: string;
  intent: Intent;
  out_of_level: boolean;
  ai_gave_text: boolean;
}

/** Öğretmen ekranı için öğrenci satırı. */
export interface StudentSummary {
  session: Session;
  summary: SummaryJson;
  submission: Submission | null;
}
