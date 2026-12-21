import type { Metadata } from "next";
import { diagnosticCollections, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import { Suspense } from "react";
import Breadcrumb from "@/components/Common/Breadcrumb";
import ShopWithSidebar from "@/components/ShopWithSidebar";
import {
  getDiagnosticCollectionCatalogData,
  getDiagnosticCollectionData,
  type GeneralDiagnosticsSearchParams,
} from "@/get-api-data/product";
import { getSiteName } from "@/get-api-data/seo-setting";

export async function generateCollectionMetadata(
  collection: DiagnosticCollectionSlug
): Promise<Metadata> {
  const { seoTitle, description } = diagnosticCollections[collection];
  const pagePath = `/${collection}`;
  const [siteName, diagnostics] = await Promise.all([
    getSiteName(),
    getDiagnosticCollectionData(collection),
  ]);
  const title = `${seoTitle} | ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: pagePath },
    robots: { index: diagnostics.products.length > 0, follow: true },
    openGraph: {
      title,
      description,
      url: pagePath,
      type: "website",
    },
  };
}

export type CollectionPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function normalizeParams(
  params: Awaited<CollectionPageProps["searchParams"]>
): GeneralDiagnosticsSearchParams {
  const result: GeneralDiagnosticsSearchParams = {};

  for (const key of ["category", "manufacturer", "sort"] as const) {
    const value = params[key];
    const normalized = Array.isArray(value) ? value.join(",") : value;
    if (normalized?.trim()) result[key] = normalized.trim();
  }

  return result;
}

async function DiagnosticsCatalog({ searchParams, collection }: CollectionPageProps & { collection: DiagnosticCollectionSlug }) {
  const params = normalizeParams(await searchParams);
  const data = await getDiagnosticCollectionCatalogData(collection, params);

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 text-center">
        <p>No {diagnosticCollections[collection].title} categories are available.</p>
      </div>
    );
  }

  return (
    <ShopWithSidebar
      key={JSON.stringify(params)}
      searchParams={params}
      data={data}
    />
  );
}

export default function DiagnosticCollectionPage({ searchParams, collection }: CollectionPageProps & { collection: DiagnosticCollectionSlug }) {
  const { title, description } = diagnosticCollections[collection];
  const pagePath = `/${collection}`;
  return (
    <main>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: title, href: pagePath },
        ]}
      />

      <section className="bg-gray-2 pt-6 pb-7">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 xl:px-0">
          <h1 className="text-2xl xl:text-heading-4 font-semibold text-dark mb-3">
            {title}
          </h1>
          <p className="text-base text-dark">{description}</p>
        </div>
      </section>

      <Suspense fallback={<div className="h-screen bg-gray-2" />}>
        <DiagnosticsCatalog searchParams={searchParams} collection={collection} />
      </Suspense>
    </main>
  );
}
