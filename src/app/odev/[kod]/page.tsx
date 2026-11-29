import type { Metadata } from "next";
import { Workspace } from "./Workspace";

export const metadata: Metadata = { title: "Çalışma alanı" };

export default async function AssignmentPage({ params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  return <Workspace kod={kod.toUpperCase()} />;
}
