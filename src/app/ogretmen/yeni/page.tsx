import { PageTitle } from "@/components/ui";
import { NewAssignmentForm } from "../_components/NewAssignmentForm";

export const metadata = { title: "Yeni ödev" };

export default function NewAssignmentPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <PageTitle title="Yeni ödev" lead="Ödev metnini yaz, yapay zekânın bu ödevde ne kadar yardım edeceğini seç." />
      <NewAssignmentForm />
    </div>
  );
}
