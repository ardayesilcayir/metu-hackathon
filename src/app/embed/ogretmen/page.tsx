import { Suspense } from "react";
import type { Metadata } from "next";
import { EmbedTeacher } from "./EmbedTeacher";

export const metadata: Metadata = { title: "Sınıf ekranı" };

export default function EmbedTeacherPage() {
  return (
    <Suspense fallback={<p className="text-ink-2">Yükleniyor…</p>}>
      <EmbedTeacher />
    </Suspense>
  );
}
