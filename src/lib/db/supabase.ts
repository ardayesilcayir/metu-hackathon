import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Assignment, Event, Session, Submission } from "../types";
import { DbError, type Repo } from "./types";

/** Supabase adaptörü. Service role anahtarı yalnızca sunucuda kullanılır. */
export class SupabaseRepo implements Repo {
  private sb: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.sb = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  }

  private ok<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
    if (res.error) throw new DbError(`${what}: ${res.error.message}`, res.error);
    return res.data as T;
  }

  async createAssignment(a: Assignment) {
    return this.ok(await this.sb.from("assignments").insert(a).select().single<Assignment>(), "Ödev oluşturulamadı");
  }
  async getAssignmentById(id: string) {
    return this.ok(await this.sb.from("assignments").select().eq("id", id).maybeSingle<Assignment>(), "Ödev okunamadı");
  }
  async getAssignmentByCode(code: string) {
    return this.ok(await this.sb.from("assignments").select().eq("code", code).maybeSingle<Assignment>(), "Ödev okunamadı");
  }
  async listAssignmentsByTeacher(teacherKey: string) {
    return this.ok(
      await this.sb
        .from("assignments")
        .select()
        .eq("teacher_key", teacherKey)
        .order("created_at", { ascending: false })
        .returns<Assignment[]>(),
      "Ödevler okunamadı",
    );
  }

  async getAssignmentByResourceLink(platform: string, resourceLinkId: string) {
    return this.ok(
      await this.sb.from("assignments").select().eq("platform", platform).eq("resource_link_id", resourceLinkId).maybeSingle<Assignment>(),
      "Ödev okunamadı",
    );
  }
  async updateAssignment(id: string, patch: Partial<Assignment>) {
    return this.ok(await this.sb.from("assignments").update(patch).eq("id", id).select().single<Assignment>(), "Ödev güncellenemedi");
  }

  async createSession(s: Session) {
    return this.ok(await this.sb.from("sessions").insert(s).select().single<Session>(), "Oturum oluşturulamadı");
  }
  async getSessionByToken(token: string) {
    return this.ok(await this.sb.from("sessions").select().eq("token", token).maybeSingle<Session>(), "Oturum okunamadı");
  }
  async getSessionById(id: string) {
    return this.ok(await this.sb.from("sessions").select().eq("id", id).maybeSingle<Session>(), "Oturum okunamadı");
  }
  async findSessionByNickname(assignmentId: string, nickname: string) {
    return this.ok(
      await this.sb
        .from("sessions")
        .select()
        .eq("assignment_id", assignmentId)
        .ilike("nickname", nickname.trim())
        .maybeSingle<Session>(),
      "Oturum okunamadı",
    );
  }
  async findSessionByLmsUser(assignmentId: string, userSub: string) {
    return this.ok(
      await this.sb.from("sessions").select().eq("assignment_id", assignmentId).eq("lms_user_sub", userSub).maybeSingle<Session>(),
      "Oturum okunamadı",
    );
  }
  async listSessionsByAssignment(assignmentId: string) {
    return this.ok(
      await this.sb
        .from("sessions")
        .select()
        .eq("assignment_id", assignmentId)
        .order("created_at", { ascending: true })
        .returns<Session[]>(),
      "Oturumlar okunamadı",
    );
  }
  async updateSession(id: string, patch: Partial<Session>) {
    return this.ok(
      await this.sb.from("sessions").update(patch).eq("id", id).select().single<Session>(),
      "Oturum güncellenemedi",
    );
  }

  async addEvent(e: Event) {
    return this.ok(await this.sb.from("events").insert(e).select().single<Event>(), "Olay kaydedilemedi");
  }
  async listEventsBySession(sessionId: string) {
    return this.ok(
      await this.sb
        .from("events")
        .select()
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true })
        .returns<Event[]>(),
      "Olaylar okunamadı",
    );
  }
  async listEventsByAssignment(assignmentId: string) {
    const sessions = await this.listSessionsByAssignment(assignmentId);
    if (sessions.length === 0) return [];
    return this.ok(
      await this.sb
        .from("events")
        .select()
        .in(
          "session_id",
          sessions.map((s) => s.id),
        )
        .order("created_at", { ascending: true })
        .returns<Event[]>(),
      "Olaylar okunamadı",
    );
  }

  async createSubmission(s: Submission) {
    return this.ok(
      await this.sb.from("submissions").upsert(s, { onConflict: "session_id" }).select().single<Submission>(),
      "Teslim kaydedilemedi",
    );
  }
  async getSubmission(sessionId: string) {
    return this.ok(
      await this.sb.from("submissions").select().eq("session_id", sessionId).maybeSingle<Submission>(),
      "Teslim okunamadı",
    );
  }
  async updateObjection(sessionId: string, objection: string) {
    return this.updateSubmission(sessionId, { objection });
  }
  async updateSubmission(sessionId: string, patch: Partial<Submission>) {
    return this.ok(
      await this.sb.from("submissions").update(patch).eq("session_id", sessionId).select().single<Submission>(),
      "Teslim güncellenemedi",
    );
  }
}
