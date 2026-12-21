import { getDiagnosticCollectionData } from "@/get-api-data/product";
import type { DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import GeneralDiagnosticsCarousel from "./GeneralDiagnostics/GeneralDiagnosticsCarousel";

export default async function DiagnosticCollectionSection({
  collection,
}: {
  collection: DiagnosticCollectionSlug;
}) {
  const { categories, products } = await getDiagnosticCollectionData(collection);

  if (!categories.length) return null;

  return (
    <section
      className="overflow-hidden py-8"
      aria-labelledby={`${collection}-title`}
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 xl:px-0">
        <GeneralDiagnosticsCarousel
          categories={categories}
          products={products}
          collection={collection}
        />
      </div>
    </section>
  );
}
