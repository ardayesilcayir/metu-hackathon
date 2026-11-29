import { NextResponse } from "next/server";
import { verifyOutcomeToken } from "@/lib/lms/verify";
import type { OutcomePayload } from "@/lib/lms/types";
import { DEMO_PLATFORM } from "@/lib/demo-lms/launch";
import { saveOutcome } from "@/lib/demo-lms/store";

/**
 * Örnek LMS'nin return_url ucu: Seviye teslim sonucunu buraya gönderir.
 * Ham gövde + Authorization: Bearer <jwt> ile doğrulanır. Seviye'nin veritabanına dokunmaz.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return NextResponse.json({ error: "Yetki başlığı yok." }, { status: 401 });

  const ok = await verifyOutcomeToken(token, rawBody, DEMO_PLATFORM);
  if (!ok) return NextResponse.json({ error: "Sonuç imzası doğrulanamadı." }, { status: 401 });

  let payload: OutcomePayload;
  try {
    payload = JSON.parse(rawBody) as OutcomePayload;
  } catch {
    return NextResponse.json({ error: "Gövde JSON değil." }, { status: 400 });
  }
  if (payload.version !== "seviye-outcome/1" || typeof payload.user_sub !== "string" || !payload.user_sub)
    return NextResponse.json({ error: "Beklenmeyen sonuç biçimi." }, { status: 400 });

  await saveOutcome(payload, new Date().toISOString());
  return NextResponse.json({ ok: true });
}
