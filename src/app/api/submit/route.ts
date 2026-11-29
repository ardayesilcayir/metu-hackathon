import { ApiError, handle, ok, readJson, str } from "@/lib/api";
import { getCurrentSession } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { MIN_WORDS, wordCount } from "@/lib/declaration";
import { sendOutcome } from "@/lib/lms/outcome";
import { previewDeclaration, submitSession } from "@/lib/services";



/**
 * POST /api/submit — Gövde: { draft?, preview?: boolean }
 * preview=true ise kaydetmeden beyan + özet döner; aksi hâlde teslim eder.
 */
export const POST = handle(async (req) => {
  const session = await getCurrentSession();
  if (!session) throw new ApiError(401, "Önce sınıf koduyla katıl.");
  const repo = getRepo();
  const assignment = await repo.getAssignmentById(session.assignment_id);
  if (!assignment) throw new ApiError(404, "Ödev bulunamadı.");

  const input = await readJson<{ draft?: unknown; preview?: unknown }>(req);
  const draft = typeof input.draft === "string" ? str(input.draft, 20000) : session.draft;

  if (input.preview === true) {
    const current = { ...session, draft };
    return ok({ ...(await previewDeclaration(current, assignment)), min_words: MIN_WORDS, word_count: wordCount(draft) });
  }

  if (session.status === "submitted") {
    const existing = await repo.getSubmission(session.id);
    return ok({ submission: existing, already: true });
  }
  if (wordCount(draft) < MIN_WORDS) throw new ApiError(400, `Teslim için en az ${MIN_WORDS} kelime yazmalısın.`);

  const submission = await submitSession(session, assignment, draft);
  // LMS ödeviyse sonucu ilet; başarısızlık teslimi engellemez (durum submissions'da tutulur).
  const updatedSession = (await repo.getSessionById(session.id)) ?? session;
  const outcome = await sendOutcome(assignment, updatedSession, submission);
  return ok({ submission: await repo.getSubmission(session.id), already: false, outcome }, 201);
});
