import type { Metadata } from "next";
import { SubmitFlow } from "./SubmitFlow";

export const metadata: Metadata = { title: "Teslim" };

export default async function SubmitPage({ params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  return <SubmitFlow kod={kod.toUpperCase()} />;
}
