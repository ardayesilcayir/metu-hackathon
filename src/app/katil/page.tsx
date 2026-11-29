import { Suspense } from "react";
import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { JoinForm } from "./JoinForm";

export const metadata: Metadata = { title: "Ödeve katıl" };

export default function JoinPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <PageTitle title="Ödeve katıl" lead="Öğretmeninin verdiği kodu ve bir rumuz yaz." />
      <Suspense fallback={<div className="card min-h-64 p-5" aria-busy />}>
        <JoinForm />
      </Suspense>
    </div>
  );
}
