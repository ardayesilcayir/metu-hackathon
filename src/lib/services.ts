import { buildDeclaration, buildSummary } from "./declaration";
import { getRepo } from "./db";
import { newId, nowIso } from "./ids";
import type { Assignment, Event, Session, StudentSummary, Submission } from "./types";

export interface AssignmentOverview {
  assignment: Assignment;
  students: StudentSummary[];
  stats: {
    joined: number;
    submitted: number;
    within_level: number;
    out_of_level: number;
    objections: number;
  };
}

/** Öğretmen sınıf ekranı: ödev + öğrenci satırları + özet sayılar. */
export async function getAssignmentOverview(assignmentId: string): Promise<AssignmentOverview | null> {
  const repo = getRepo();
  const assignment = await repo.getAssignmentById(assignmentId);
  if (!assignment) return null;
  const [sessions, events] = await Promise.all([
    repo.listSessionsByAssignment(assignmentId),
    repo.listEventsByAssignment(assignmentId),
  ]);
  const bySession = new Map<string, Event[]>();
  for (const e of events) {
    const arr = bySession.get(e.session_id) ?? [];
    arr.push(e);
    bySession.set(e.session_id, arr);
  }
  const students: StudentSummary[] = await Promise.all(
    sessions.map(async (session) => ({
      session,
      summary: buildSummary(session, bySession.get(session.id) ?? []),
      submission: session.status === "submitted" ? await repo.getSubmission(session.id) : null,
    })),
  );
  const stats = {
    joined: students.length,
    submitted: students.filter((s) => s.session.status === "submitted").length,
    within_level: students.filter((s) => s.summary.ai_used && s.summary.out_of_level_count === 0).length,
    out_of_level: students.filter((s) => s.summary.out_of_level_count > 0).length,
    objections: students.filter((s) => s.submission?.objection).length,
  };
  return { assignment, students, stats };
}

export interface StudentDetail extends StudentSummary {
  events: Event[];
}

export async function getStudentDetail(sessionId: string): Promise<StudentDetail | null> {
  const repo = getRepo();
  const session = await repo.getSessionById(sessionId);
  if (!session) return null;
  const [events, submission] = await Promise.all([repo.listEventsBySession(sessionId), repo.getSubmission(sessionId)]);
  return { session, events, summary: buildSummary(session, events), submission };
}

/** Teslim: olaylardan deterministik beyan + özet üretir, oturumu kapatır. */
export async function submitSession(session: Session, assignment: Assignment, finalDraft: string): Promise<Submission> {
  const repo = getRepo();
  const draft = finalDraft.trim() ? finalDraft : session.draft;
  const updated = await repo.updateSession(session.id, {
    draft,
    first_draft: session.first_draft || draft,
    status: "submitted",
  });
  const events = await repo.listEventsBySession(session.id);
  const summary = buildSummary(updated, events);
  const declaration = buildDeclaration(assignment.level, summary);
  const submission = await repo.createSubmission({
    session_id: session.id,
    final_draft: draft,
    declaration,
    summary_json: summary,
    objection: null,
    submitted_at: nowIso(),
  });
  await repo.addEvent({
    id: newId(),
    session_id: session.id,
    type: "submit",
    content: "",
    intent: null,
    out_of_level: false,
    ai_gave_text: false,
    created_at: nowIso(),
  });
  return submission;
}

/** Teslim öncesi önizleme: kaydetmeden beyan ve özeti hesaplar. */
export async function previewDeclaration(session: Session, assignment: Assignment) {
  const events = await getRepo().listEventsBySession(session.id);
  const summary = buildSummary(session, events);
  return { summary, declaration: buildDeclaration(assignment.level, summary) };
}
