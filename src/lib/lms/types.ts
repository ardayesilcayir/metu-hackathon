import type { Level } from "../types";

export type LmsRole = "instructor" | "learner";

/**
 * LMS'den gelen başlatma bağlamı. Alan adları LTI 1.3 taleplerine karşılık gelir
 * (eşleme verify.ts içinde tek yerde tutulur).
 */
export interface LaunchContext {
  platform: string; // iss
  deployment_id: string; // https://purl.imsglobal.org/spec/lti/claim/deployment_id
  context_id: string; // .../claim/context.id  (ders)
  resource_link_id: string; // .../claim/resource_link.id (ödev / etkinlik)
  resource_title: string; // .../claim/resource_link.title
  resource_body?: string; // .../claim/resource_link.description
  user_sub: string; // sub — yalnızca opak kimlik; ad / e-posta asla alınmaz
  role: LmsRole; // .../claim/roles
  return_url?: string; // .../claim/launch_presentation.return_url — sonuç bu adrese gönderilir
  custom: { seviye_level?: Level; grade?: string }; // .../claim/custom (grade: sınıf düzeyi, ör. "9")
}

/** Teslim sonucu LMS'ye bu biçimde gönderilir. Not / puan içermez. */
export interface OutcomePayload {
  version: "seviye-outcome/1";
  platform: string;
  deployment_id: string;
  context_id: string;
  resource_link_id: string;
  user_sub: string;
  status: "submitted_pending_review";
  status_text: "Teslim edildi, öğretmen değerlendirmesi bekleniyor";
  submitted_at: string;
  final_draft: string;
  declaration: string;
  summary_lines: string[];
  objection: string | null;
  teacher_panel: {
    launch_url: string; // LMS kendi imzalı belirteciyle buraya instructor olarak başlatır
    resource_link_id: string;
    focus_session_id: string;
  };
}

/** Gömülü ekranların API'ye gönderdiği kısa ömürlü anahtarın içeriği. */
export type AppKeyClaims =
  | { kind: "teacher"; teacher_key: string; launch: LaunchContext }
  | { kind: "student"; session_token: string; assignment_id: string };
