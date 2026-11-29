import type { Metadata } from "next";
import { EmbedSetup } from "./EmbedSetup";

export const metadata: Metadata = { title: "Seviye seç" };

export default function EmbedSetupPage() {
  return <EmbedSetup />;
}
