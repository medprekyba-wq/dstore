import type { Metadata } from "next";
import { Suspense } from "react";
import Breadcrumb from "@/components/Common/Breadcrumb";
import ShopWithSidebar from "@/components/ShopWithSidebar";
import {
  getGeneralDiagnosticsCatalogData,
  getGeneralDiagnosticsData,
  type GeneralDiagnosticsSearchParams,
} from "@/get-api-data/product";
import { getSiteName } from "@/get-api-data/seo-setting";

const PAGE_PATH = "/general-diagnostics";
const DESCRIPTION =
  "Explore general diagnostic devices and medical equipment for routine examinations and patient assessment.";

export async function generateMetadata(): Promise<Metadata> {
  const [siteName, diagnostics] = await Promise.all([
    getSiteName(),
    getGeneralDiagnosticsData(),
  ]);
  const title = `General Diagnostics – Medical Diagnostic Devices | ${siteName}`;

  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: PAGE_PATH },
    robots: { index: diagnostics.products.length > 0, follow: true },
    openGraph: {
      title,
      description: DESCRIPTION,
      url: PAGE_PATH,
      type: "website",
    },
  };
}

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function normalizeParams(
  params: Awaited<PageProps["searchParams"]>
): GeneralDiagnosticsSearchParams {
  const result: GeneralDiagnosticsSearchParams = {};

  for (const key of ["category", "manufacturer", "sort"] as const) {
    const value = params[key];
    const normalized = Array.isArray(value) ? value.join(",") : value;
    if (normalized?.trim()) result[key] = normalized.trim();
  }

  return result;
}

async function DiagnosticsCatalog({ searchParams }: PageProps) {
  const params = normalizeParams(await searchParams);
  const data = await getGeneralDiagnosticsCatalogData(params);

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 text-center">
        <p>No General Diagnostics categories are available.</p>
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

export default function GeneralDiagnosticsPage({ searchParams }: PageProps) {
  return (
    <main>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "General Diagnostics", href: PAGE_PATH },
        ]}
      />

      <section className="bg-gray-2 pt-6 pb-7">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 xl:px-0">
          <h1 className="text-2xl xl:text-heading-4 font-semibold text-dark mb-3">
            General Diagnostics
          </h1>
          <p className="text-base text-dark">{DESCRIPTION}</p>
        </div>
      </section>

      <Suspense fallback={<div className="h-screen bg-gray-2" />}>
        <DiagnosticsCatalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
