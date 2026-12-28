import BlogItem from "@/components/Blog/BlogItem";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { getPostCategories, getPostsByCategory } from "@/get-api-data/blog";
import { getSiteName } from "@/get-api-data/seo-setting";
import { Blog } from "@/types/blogItem";
import { Suspense } from "react";
import { notFound } from "next/navigation";

// Build-only fallback for an empty dataset with Cache Components.
const EMPTY_BLOG_CATEGORY_SLUG = "__diagnostore-empty-blog-category__";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  if (slug === EMPTY_BLOG_CATEGORY_SLUG) notFound();
  const site_name = await getSiteName();
  const siteURL = process.env.SITE_URL;
  return {
    title: `${slug} Blogs | ${site_name}`,
    description: `This is ${slug} Blogs page for ${site_name}`,
    author: site_name,
    alternates: {
      canonical: `${siteURL}/blog/categories/${slug}`,
    },
  };
}

export async function generateStaticParams() {
  const categories = await getPostCategories();
  const params = categories
    .filter((category) => Boolean(category.slug))
    .map((category) => ({ slug: category.slug }));
  return params.length > 0 ? params : [{ slug: EMPTY_BLOG_CATEGORY_SLUG }];
}

const BlogCategoriesPage = ({ params }: PageProps) => {
  return (
    <Suspense fallback={<div className="h-screen bg-gray-2" />}>
      <AsyncBlogCategoriesContent paramsPromise={params} />
    </Suspense>
  );
};

async function AsyncBlogCategoriesContent({
  paramsPromise,
}: {
  paramsPromise: PageProps["params"];
}) {
  const { slug } = await paramsPromise;
  if (slug === EMPTY_BLOG_CATEGORY_SLUG) notFound();
  const blogData: Blog[] = await getPostsByCategory(slug);

  return (
    <>
      <Breadcrumb
        items={[
          {
            label: "Home",
            href: "/",
          },
          {
            label: "Blogs",
            href: "/blog",
          },
          {
            label: slug,
            href: `/blog/categories/${slug}`,
          },
        ]}
        seoHeading={true}
      />
      <section className="overflow-hidden pb-20 bg-gray-2">
        <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-7.5">
            {blogData.length > 0 ? (
              blogData.map((blog, key) => <BlogItem blog={blog} key={key} />)
            ) : (
              <p>No posts found!</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default BlogCategoriesPage;
