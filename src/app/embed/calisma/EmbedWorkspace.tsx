"use client";

import { Workspace } from "@/app/odev/[kod]/Workspace";

/** Gömülü çalışma alanı: Workspace embedded modda anahtarı URL'den alır ve Bearer ile yükler. */
export function EmbedWorkspace() {
  return <Workspace kod="" embedded />;
}
