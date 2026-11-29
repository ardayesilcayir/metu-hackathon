import { Suspense } from "react";
import { ClassView } from "../../_components/ClassView";

export const metadata = { title: "Sınıf ekranı" };

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassView assignmentId={id} />;
}

export default function TeacherAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <Suspense fallback={<p className="text-ink-2">Yükleniyor…</p>}>
        <Inner params={params} />
      </Suspense>
    </div>
  );
}
