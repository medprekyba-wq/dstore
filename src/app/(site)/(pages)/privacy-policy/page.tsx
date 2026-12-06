import { Suspense } from "react";
import type { Metadata } from "next";
import { getPrivacyPolicies } from "@/get-api-data/privacy-policy";
import Breadcrumb from "@/components/Common/Breadcrumb";

export const metadata: Metadata = {
  title: "Privacy Policy | DiagnoStore",
  description: "Learn how DiagnoStore processes personal data, uses cookies and protects your privacy rights.",
  alternates: { canonical: "https://www.diagnostore.com/privacy-policy" },
};

async function PrivacyContent() {
  const [policy] = await getPrivacyPolicies();
  const headings: { id: string; label: string }[] = [];
  const html = (policy?.description || "").replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi, (_, attrs: string, inner: string) => {
    const id = `privacy-${headings.length + 1}`;
    const label = inner.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
    headings.push({ id, label });
    return `<h2${attrs.replace(/\s+id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")} id="${id}">${inner}</h2>`;
  });
  return <section className="bg-white py-8 md:py-12">
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="mb-6 border-b border-[#e5e7eb] pb-5">
        <h1 className="text-3xl font-bold text-dark">{policy?.title || "Privacy Policy"}</h1>
        <p className="mt-2 text-sm text-dark">How we handle your personal data and protect your privacy.</p>
      </header>
      <div className={headings.length ? "grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]" : ""}>
        {headings.length > 0 && <aside className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
          <nav aria-label="Contents" className="py-2"><h2 className="mb-2 font-semibold text-dark">Contents</h2>
            <ul className="space-y-2 text-sm">{headings.map(h => <li key={h.id}><a className="hover:text-blue" href={`#${h.id}`}>{h.label}</a></li>)}</ul>
          </nav>
        </aside>}
        <article className="prose prose-base max-w-none prose-headings:scroll-mt-32 prose-h2:mt-6 prose-h2:mb-2 prose-h2:text-xl prose-h2:border-b prose-h2:border-[#e5e7eb] prose-h2:pb-2 prose-p:my-2 prose-li:my-1 prose-ul:my-2 prose-hr:border-[#e5e7eb] [&_p]:!text-base [&_li]:!text-base" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  </section>;
}
export default function PrivacyPolicyPage() {
  return <main><Breadcrumb items={[{label:"Home",href:"/"},{label:"Privacy Policy",href:"/privacy-policy"}]} />
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8" role="status">Loading privacy policy...</div>}><PrivacyContent /></Suspense>
  </main>;
}
