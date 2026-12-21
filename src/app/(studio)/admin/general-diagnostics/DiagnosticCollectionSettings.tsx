import { diagnosticCollections, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import { authenticate } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { redirect } from "next/navigation";
import GeneralDiagnosticsForm from "./GeneralDiagnosticsForm";

export default async function DiagnosticCollectionSettings({ collection }: { collection: DiagnosticCollectionSlug }) {
  const { id, title } = diagnosticCollections[collection];
  const session = await authenticate();
  if (!session) redirect("/auth/signin");

  const [categories, settings] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
    prisma.generalDiagnosticsSetting.findUnique({
      where: { id },
      select: { categoryIds: true },
    }),
  ]);

  const savedIds = new Set(settings?.categoryIds ?? []);
  const selectedIds = categories
    .filter((category) => savedIds.has(category.id))
    .map((category) => category.id);

  return (
    <div className="max-w-5xl mx-auto bg-white border rounded-xl shadow-1 border-gray-3">
      <div className="px-6 py-5 border-b border-gray-3">
        <h2 className="text-base font-semibold text-dark">{title}</h2>
      </div>
      <div className="p-6">
        <GeneralDiagnosticsForm key={collection} collection={collection} categories={categories} selectedIds={selectedIds} />
      </div>
    </div>
  );
}
