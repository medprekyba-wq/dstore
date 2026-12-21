import Link from "next/link";
import type { ReactNode } from "react";
import { diagnosticCollections, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";

type CategoryLink = {
  id: number;
  title: string;
  slug: string;
};

export default function GeneralDiagnosticsTitle({
  categories,
  navigation,
  collection = "general-diagnostics",
}: {
  categories: CategoryLink[];
  navigation?: ReactNode;
  collection?: DiagnosticCollectionSlug;
}) {
  const { title } = diagnosticCollections[collection];

  return (
    <div className="mb-7">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2
          id={`${collection}-title`}
          className="text-xl font-semibold xl:text-heading-5 text-dark"
        >
          {title}
        </h2>
        {collection === "diagnostic-testing" && (
          <Link
            href={`/${collection}`}
            aria-label={`View all ${title} products`}
            className="shrink-0 inline-flex font-medium text-custom-sm py-2.5 px-7 rounded-lg border-gray-3 border bg-gray-1 text-dark ease-out duration-200 hover:bg-dark hover:text-white hover:border-transparent"
          >
            View All
          </Link>
        )}
      </div>
      <div className="flex items-center justify-between gap-4">
        <nav className="min-w-0 flex-1" aria-label={`${title} categories`}>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center gap-3">
                <Link
                  href={`/categories/${encodeURIComponent(category.slug)}`}
                  className="text-[15px] font-semibold text-dark hover:text-blue hover:underline focus-visible:underline transition-colors duration-200"
                >
                  {category.title}
                </Link>
                <span aria-hidden="true" className="text-gray-4">|</span>
              </li>
            ))}
            <li>
              <Link
                href={`/${collection}`}
                aria-label={`View all ${title} products`}
                className="text-[15px] font-semibold text-dark hover:text-blue hover:underline focus-visible:underline transition-colors duration-200"
              >
                View All
              </Link>
            </li>
          </ul>
        </nav>
        {navigation && <div className="shrink-0">{navigation}</div>}
      </div>
    </div>
  );
}
