import type { Assignment, Event, Session, Submission } from "../types";

export interface Repo {
  // assignments
  createAssignment(a: Assignment): Promise<Assignment>;
  getAssignmentById(id: string): Promise<Assignment | null>;
  getAssignmentByCode(code: string): Promise<Assignment | null>;
  listAssignmentsByTeacher(teacherKey: string): Promise<Assignment[]>;
  getAssignmentByResourceLink(platform: string, resourceLinkId: string): Promise<Assignment | null>;
  updateAssignment(id: string, patch: Partial<Assignment>): Promise<Assignment>;
  // sessions
  createSession(s: Session): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | null>;
  getSessionById(id: string): Promise<Session | null>;
  findSessionByNickname(assignmentId: string, nickname: string): Promise<Session | null>;
  findSessionByLmsUser(assignmentId: string, userSub: string): Promise<Session | null>;
  listSessionsByAssignment(assignmentId: string): Promise<Session[]>;
  updateSession(id: string, patch: Partial<Session>): Promise<Session>;
  // events
  addEvent(e: Event): Promise<Event>;
  listEventsBySession(sessionId: string): Promise<Event[]>;
  listEventsByAssignment(assignmentId: string): Promise<Event[]>;
  // submissions
  createSubmission(s: Submission): Promise<Submission>;
  getSubmission(sessionId: string): Promise<Submission | null>;
  updateObjection(sessionId: string, objection: string): Promise<Submission>;
  updateSubmission(sessionId: string, patch: Partial<Submission>): Promise<Submission>;
}

export class DbError extends Error {
  constructor(
    message: string,
    public cause?: unknown,
  ) {
    super(message);
    this.name = "DbError";
  }
}
