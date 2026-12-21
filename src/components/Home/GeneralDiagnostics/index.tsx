import { getGeneralDiagnosticsData } from "@/get-api-data/product";
import GeneralDiagnosticsCarousel from "./GeneralDiagnosticsCarousel";

export default async function GeneralDiagnostics() {
  const { categories, products } = await getGeneralDiagnosticsData();

  if (!categories.length) return null;

  return (
    <section
      className="overflow-hidden pt-8"
      aria-labelledby="general-diagnostics-title"
    >
      <div className="max-w-7xl w-full mx-auto px-4 pb-8 sm:px-8 xl:px-0 border-b border-gray-3">
        <GeneralDiagnosticsCarousel categories={categories} products={products} />
      </div>
    </section>
  );
}
