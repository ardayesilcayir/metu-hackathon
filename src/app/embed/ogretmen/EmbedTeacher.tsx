"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";
import { ClassView } from "@/app/ogretmen/_components/ClassView";

export function EmbedTeacher() {
  const params = useSearchParams();
  // ?id ve ?session yalnızca ilk render'da okunur; ClassView URL'den yalnızca key'i siler.
  const [id] = useState(() => params.get("id") ?? "");
  const [session] = useState(() => params.get("session"));

  if (!id) {
    return (
      <div className="mx-auto max-w-md py-6">
        <Notice tone="warn">Ödev belirtilmedi. Ödevi yeniden aç.</Notice>
      </div>
    );
  }
  return <ClassView assignmentId={id} embedded initialSelected={session} />;
}
