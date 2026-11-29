import { NextResponse } from "next/server";
import { resetDemoStore } from "@/lib/demo-lms/store";

/** Demo için örnek LMS deposunu sıfırlar. */
export async function GET() {
  await resetDemoStore();
  return NextResponse.json({ ok: true });
}
