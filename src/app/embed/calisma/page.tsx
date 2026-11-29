import type { Metadata } from "next";
import { EmbedWorkspace } from "./EmbedWorkspace";

export const metadata: Metadata = { title: "Çalışma alanı" };

export default function EmbedWorkPage() {
  return <EmbedWorkspace />;
}
