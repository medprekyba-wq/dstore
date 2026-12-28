import { Metadata } from 'next';
import BlogDetailsWithSidebar from '@/components/BlogDetailsWithSidebar';
import { getBlogs, getSingleBlog } from '@/get-api-data/blog';
import { getSiteName } from '@/get-api-data/seo-setting';
import Breadcrumb from '@/components/Common/Breadcrumb';

export const generateMetadata = async (): Promise<Metadata> => {
    const site_name = await getSiteName();
    const blogs = await getBlogs();
    const slug = blogs[1]?.slug;
    const blogData = slug ? await getSingleBlog(slug) : null;
    return {
        title: `${blogData?.title || "Blog Details With Sidebar"} | ${site_name}`,
        description: blogData?.metadata || `This is Blog Details With Sidebar Page for ${site_name}`,
        ...(blogData?.slug
            ? { alternates: { canonical: `${process.env.SITE_URL}/blog/${blogData.slug}` } }
            : { robots: { index: false, follow: true } }),
    };
};

const BlogDetailsWithSidebarPage = async () => {
  const blogs = await getBlogs();
  const slug = blogs[1]?.slug;

  const blogData = slug ? await getSingleBlog(slug) : null;

  return (
    <main>
      {blogData ? (
        <BlogDetailsWithSidebar blogData={blogData} />
      ) : (
        <div className="pb-20 pt-40 text-center">No blog article has been found</div>
      )}
    </main>
  );
};

export default BlogDetailsWithSidebarPage;
