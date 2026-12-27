import { getDiagnosticCollectionData } from "@/get-api-data/product";
import { diagnosticCollectionSlugs } from "@/lib/diagnostic-collections";
import { getGlobalFAQs } from "@/lib/faq";
import { cacheTag } from "next/cache";
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prismaDB";

const BASE_URL = "https://www.diagnostore.com";

async function getActiveSitemapProducts() {
  "use cache";
  cacheTag("products");
  return prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, faqs, diagnosticData] = await Promise.all([
    getActiveSitemapProducts(),
    prisma.category.findMany({
      select: {
        slug: true,
        updatedAt: true,
      },
    }),
    getGlobalFAQs(),
    Promise.all(diagnosticCollectionSlugs.map(async (slug) => ({
      slug,
      data: await getDiagnosticCollectionData(slug),
    }))),
  ]);

  const productUrls: MetadataRoute.Sitemap = products.map(
    (product) => ({
      url: `${BASE_URL}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  const categoryUrls: MetadataRoute.Sitemap = categories.map(
    (category) => ({
      url: `${BASE_URL}/categories/${category.slug}`,
      lastModified: category.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  const staticUrls: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/sitemap`, changeFrequency: "weekly" },
    { url: `${BASE_URL}/terms-condition`, changeFrequency: "monthly" },
    { url: `${BASE_URL}/returns-refunds`, changeFrequency: "monthly" },
    {
      url: `${BASE_URL}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/shop`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/popular`,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  return [
    ...staticUrls,
    ...diagnosticData
      .filter(({ data }) => data.products.length > 0)
      .map(({ slug }) => ({ url: `${BASE_URL}/${slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...(faqs.length ? [{ url: `${BASE_URL}/faq`, changeFrequency: "weekly" as const }] : []),
    ...categoryUrls,
    ...productUrls,
  ];
}
