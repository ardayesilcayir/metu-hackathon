import { NextResponse } from "next/server";
import { createActivity, deleteActivity, updateActivity } from "@/lib/demo-lms/store";
import { requireDemoRoleApi } from "@/lib/demo-lms/users";

/** Etkinlik yönetimi yalnızca öğretmen rolüyle (demo_lms_user çerezi). */

/** POST: yeni etkinlik oluştur { title, body } → { activity }. (LMS tarafı; Seviye ayarı henüz yok.) */
export async function POST(req: Request) {
  const guard = await requireDemoRoleApi("instructor");
  if ("error" in guard) return guard.error;
  const body = (await req.json().catch(() => ({}))) as { title?: unknown; body?: unknown };
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (title.length < 3) return NextResponse.json({ error: "Etkinlik başlığı en az 3 karakter olmalı." }, { status: 400 });
  if (text.length < 10) return NextResponse.json({ error: "Ödev açıklaması en az 10 karakter olmalı." }, { status: 400 });
  const activity = await createActivity({ title, body: text });
  return NextResponse.json({ ok: true, activity }, { status: 201 });
}

/** PATCH: Seviye ayarı tamamlandı { id, added, level } → { activity }. */
export async function PATCH(req: Request) {
  const guard = await requireDemoRoleApi("instructor");
  if ("error" in guard) return guard.error;
  const body = (await req.json().catch(() => ({}))) as { id?: unknown; added?: unknown; level?: unknown };
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Etkinlik belirtilmedi." }, { status: 400 });
  const added = typeof body.added === "boolean" ? body.added : undefined;
  const lvl = Number(body.level);
  const level = Number.isInteger(lvl) && lvl >= 1 && lvl <= 5 ? lvl : body.level === null ? null : undefined;
  const patch: { added?: boolean; level?: number | null } = {};
  if (added !== undefined) patch.added = added;
  if (level !== undefined) patch.level = level;
  const activity = await updateActivity(id, patch);
  if (!activity) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  return NextResponse.json({ ok: true, activity });
}

/** DELETE: ?id=… etkinliği ve sonuçlarını siler (yalnızca demo). */
export async function DELETE(req: Request) {
  const guard = await requireDemoRoleApi("instructor");
  if ("error" in guard) return guard.error;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "Etkinlik belirtilmedi." }, { status: 400 });
  const ok = await deleteActivity(id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
