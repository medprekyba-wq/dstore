import type { Metadata } from "next";
import Link from "next/link";
import { getSiteName } from "@/get-api-data/seo-setting";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { prisma } from "@/lib/prismaDB";
import { Suspense } from "react";
import { connection } from "next/server";

export const generateMetadata = async (): Promise<Metadata> => {
  const siteName = await getSiteName();

  return {
    title: `Sitemap – Product Categories | ${siteName}`,
    description: `Browse all medical equipment and diagnostic device categories available at ${siteName}. Explore our complete product category directory.`,
    alternates: { canonical: "https://www.diagnostore.com/sitemap" },
    robots: { index: true, follow: true },
  };
};

type SitemapCategory = {
  id: number;
  title: string;
  slug: string;
  parentId: number | null;
};

function CategoryBranch({ category, childrenByParent, ancestors = [] }: {
  category: SitemapCategory;
  childrenByParent: Map<number | null, SitemapCategory[]>;
  ancestors?: number[];
}) {
  if (ancestors.includes(category.id)) return null;
  const children = childrenByParent.get(category.id) ?? [];
  const path = [...ancestors, category.id];

  return (
    <li className="min-w-0 break-words">
      <Link
        href={`/categories/${category.slug}`}
        className={`text-base duration-200 ease-out hover:text-blue ${ancestors.length === 0 ? "font-semibold" : ""}`}
      >
        {category.title}
      </Link>
      {children.length > 0 && (
        <ul className="mt-2 list-disc space-y-2 pl-4 text-sm">
          {children.map((child) => (
            <CategoryBranch key={child.id} category={child}
              childrenByParent={childrenByParent} ancestors={path} />
          ))}
        </ul>
      )}
    </li>
  );
}

async function ProductCategories() {
  await connection();
  const categories = await prisma.category.findMany({
    select: { id: true, title: true, slug: true, parentId: true },
    orderBy: { title: "asc" },
  });
  const childrenByParent = new Map<number | null, SitemapCategory[]>();
  for (const category of categories) {
    const siblings = childrenByParent.get(category.parentId) ?? [];
    siblings.push(category);
    childrenByParent.set(category.parentId, siblings);
  }
  const roots = childrenByParent.get(null) ?? [];
  return roots.length ? (
    <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {roots.map((category) => (
        <CategoryBranch key={category.id} category={category}
          childrenByParent={childrenByParent} />
      ))}
    </ul>
  ) : <p className="text-sm text-dark">No product categories available.</p>;
}

const SitemapPage = () => {
  return (
    <main>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Sitemap", href: "/sitemap" },
        ]}
        seoHeading={false}
      />

      <section className="bg-white py-8 md:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
          <header className="mb-8 border-b border-[#e5e7eb] pb-5">
            <h1 className="mb-2 text-3xl font-semibold text-dark">Sitemap</h1>
            <p className="text-base text-dark">
              Browse our complete range of medical equipment and diagnostic
              devices by product category.
            </p>
          </header>

          <section aria-labelledby="product-categories" className="mb-10">
            <h2 id="product-categories" className="mb-5 text-xl font-semibold text-dark">
              Product Categories
            </h2>
            <Suspense fallback={<p className="text-sm">Loading categories...</p>}>
              <ProductCategories />
            </Suspense>
          </section>

        </div>
      </section>
    </main>
  );
};

export default SitemapPage;
