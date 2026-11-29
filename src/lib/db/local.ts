import { promises as fs } from "node:fs";
import path from "node:path";
import type { Assignment, Event, Session, Submission } from "../types";
import { DbError, type Repo } from "./types";

interface Store {
  assignments: Assignment[];
  sessions: Session[];
  events: Event[];
  submissions: Submission[];
}

const EMPTY: Store = { assignments: [], sessions: [], events: [], submissions: [] };

/**
 * Yerel JSON dosyası adaptörü. Supabase bilgileri yoksa demo için kullanılır.
 * Tüm yazmalar tek bir promise zinciri üzerinden sıralanır.
 */
export class LocalRepo implements Repo {
  private file: string;
  private queue: Promise<unknown> = Promise.resolve();
  private cache: Store | null = null;

  constructor(dir = path.join(process.cwd(), ".data")) {
    this.file = path.join(dir, "db.json");
  }

  private async load(): Promise<Store> {
    if (this.cache) return this.cache;
    try {
      const raw = await fs.readFile(this.file, "utf8");
      this.cache = { ...EMPTY, ...(JSON.parse(raw) as Partial<Store>) };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") this.cache = structuredClone(EMPTY);
      else throw new DbError("Yerel veritabanı okunamadı", err);
    }
    return this.cache!;
  }

  private async save(store: Store): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const json = JSON.stringify(store, null, 2);
    const tmp = this.file + ".tmp";
    await fs.writeFile(tmp, json, "utf8");
    // OneDrive / antivirüs dosyayı kısa süre kilitleyebilir (EPERM/EBUSY): birkaç kez dene, sonra doğrudan yaz.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await fs.rename(tmp, this.file);
        return;
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") throw new DbError("Yerel veritabanı yazılamadı", err);
        await new Promise((r) => setTimeout(r, 50 * (attempt + 1)));
      }
    }
    try {
      await fs.writeFile(this.file, json, "utf8");
      await fs.rm(tmp, { force: true });
    } catch (err) {
      throw new DbError("Yerel veritabanı yazılamadı", err);
    }
  }

  private write<T>(fn: (s: Store) => T): Promise<T> {
    const run = this.queue.then(async () => {
      const store = await this.load();
      const out = fn(store);
      await this.save(store);
      return out;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async read<T>(fn: (s: Store) => T): Promise<T> {
    await this.queue;
    return fn(await this.load());
  }

  createAssignment(a: Assignment) {
    return this.write((s) => {
      s.assignments.push(a);
      return a;
    });
  }
  getAssignmentById(id: string) {
    return this.read((s) => s.assignments.find((a) => a.id === id) ?? null);
  }
  getAssignmentByCode(code: string) {
    return this.read((s) => s.assignments.find((a) => a.code === code) ?? null);
  }
  listAssignmentsByTeacher(teacherKey: string) {
    return this.read((s) =>
      s.assignments
        .filter((a) => a.teacher_key === teacherKey)
        .sort((x, y) => y.created_at.localeCompare(x.created_at)),
    );
  }

  getAssignmentByResourceLink(platform: string, resourceLinkId: string) {
    return this.read((s) => s.assignments.find((a) => a.platform === platform && a.resource_link_id === resourceLinkId) ?? null);
  }
  updateAssignment(id: string, patch: Partial<Assignment>) {
    return this.write((s) => {
      const a = s.assignments.find((x) => x.id === id);
      if (!a) throw new DbError("Ödev bulunamadı");
      Object.assign(a, patch);
      return a;
    });
  }

  createSession(sess: Session) {
    return this.write((s) => {
      s.sessions.push(sess);
      return sess;
    });
  }
  getSessionByToken(token: string) {
    return this.read((s) => s.sessions.find((x) => x.token === token) ?? null);
  }
  getSessionById(id: string) {
    return this.read((s) => s.sessions.find((x) => x.id === id) ?? null);
  }
  findSessionByNickname(assignmentId: string, nickname: string) {
    const n = nickname.trim().toLocaleLowerCase("tr");
    return this.read(
      (s) =>
        s.sessions.find(
          (x) => x.assignment_id === assignmentId && x.nickname.toLocaleLowerCase("tr") === n,
        ) ?? null,
    );
  }
  findSessionByLmsUser(assignmentId: string, userSub: string) {
    return this.read((s) => s.sessions.find((x) => x.assignment_id === assignmentId && x.lms_user_sub === userSub) ?? null);
  }
  listSessionsByAssignment(assignmentId: string) {
    return this.read((s) =>
      s.sessions
        .filter((x) => x.assignment_id === assignmentId)
        .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    );
  }
  updateSession(id: string, patch: Partial<Session>) {
    return this.write((s) => {
      const sess = s.sessions.find((x) => x.id === id);
      if (!sess) throw new DbError("Oturum bulunamadı");
      Object.assign(sess, patch);
      return sess;
    });
  }

  addEvent(e: Event) {
    return this.write((s) => {
      s.events.push(e);
      return e;
    });
  }
  listEventsBySession(sessionId: string) {
    return this.read((s) => s.events.filter((e) => e.session_id === sessionId));
  }
  listEventsByAssignment(assignmentId: string) {
    return this.read((s) => {
      const ids = new Set(s.sessions.filter((x) => x.assignment_id === assignmentId).map((x) => x.id));
      return s.events.filter((e) => ids.has(e.session_id));
    });
  }

  createSubmission(sub: Submission) {
    return this.write((s) => {
      s.submissions = s.submissions.filter((x) => x.session_id !== sub.session_id);
      s.submissions.push(sub);
      return sub;
    });
  }
  getSubmission(sessionId: string) {
    return this.read((s) => s.submissions.find((x) => x.session_id === sessionId) ?? null);
  }
  updateObjection(sessionId: string, objection: string) {
    return this.updateSubmission(sessionId, { objection });
  }
  updateSubmission(sessionId: string, patch: Partial<Submission>) {
    return this.write((s) => {
      const sub = s.submissions.find((x) => x.session_id === sessionId);
      if (!sub) throw new DbError("Teslim bulunamadı");
      Object.assign(sub, patch);
      return sub;
    });
  }
}
