import ProductItem from "@/components/Common/ProductItem";
import { getDiagnosticCollectionData } from "@/get-api-data/product";
import GeneralDiagnosticsTitle from "../GeneralDiagnostics/GeneralDiagnosticsTitle";

export default async function DiagnosticTesting() {
  const { categories, products } = await getDiagnosticCollectionData(
    "diagnostic-testing"
  );

  if (!categories.length) return null;

  return (
    <section
      className="overflow-hidden pt-8 pb-8 last-of-type:pb-24"
      aria-labelledby="diagnostic-testing-title"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 xl:px-0">
        <GeneralDiagnosticsTitle
          categories={categories}
          collection="diagnostic-testing"
        />

        {products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7.5 gap-y-9">
            {products.map((item) => (
              <ProductItem item={item} key={item.id} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
