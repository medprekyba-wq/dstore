import "../../../css/faq.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { getGlobalFAQs } from "@/lib/faq";
import { sanitizeFaqHtml } from "@/lib/sanitize-html";

const SITE_URL = (process.env.SITE_URL || "https://www.diagnostore.com").replace(/\/+$/, "");
export const metadata: Metadata = {
  title: "Frequently Asked Questions | DiagnoStore",
  description: "Find answers to frequently asked questions about our products, orders and services.",
  alternates: { canonical: `${SITE_URL}/faq` },
};

async function FAQContent() {
  const items = await getGlobalFAQs();
  const grouped = new Map<string, typeof items>();
  for (const item of items) {
    const name = item.group?.trim() || "General Information";
    const group = grouped.get(name) || [];
    group.push(item);
    grouped.set(name, group);
  }
  const used = new Set<string>();
  const groups = Array.from(grouped, ([name, questions]) => {
    const base = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "group";
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return { name, questions, id };
  });
  if (!groups.length) return <p className="py-4 text-sm">No frequently asked questions yet.</p>;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
        <nav aria-label="FAQ categories" className="py-2">
          <h2 className="mb-2 font-semibold text-dark">FAQ Categories</h2>
          <ul className="space-y-2 text-sm">
            {groups.map(g => <li key={g.id}><a className="hover:text-blue" href={`#${g.id}`}>{g.name}</a></li>)}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0 space-y-6">
        {groups.map(g => (
          <section key={g.id} id={g.id} className="scroll-mt-32">
            <h2 className="mb-2 text-xl font-semibold text-dark">{g.name}</h2>
            {g.questions.map(item => (
              <details key={item.id} className="group border-b border-[#e5e7eb]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium text-dark hover:text-blue [&::-webkit-details-marker]:hidden">
                  <span className="text-base font-medium leading-6">{item.question}</span>
                  <span aria-hidden="true" className="shrink-0 text-lg"><span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span></span>
                </summary>
                <div className="faq-answer prose prose-base text-base font-normal [&_p]:!text-base [&_li]:!text-base max-w-none overflow-x-auto pb-3 prose-p:my-2 prose-a:text-blue prose-a:break-words prose-hr:border-[#e5e7eb] [&_td]:border [&_th]:border [&_td]:border-[#e5e7eb] [&_th]:border-[#e5e7eb] [&_td]:p-2 [&_th]:p-2" dangerouslySetInnerHTML={{ __html: sanitizeFaqHtml(item.answer) }} />
              </details>
            ))}
          </section>
        ))}
        <p className="text-sm">Need more information? <Link href="/contact" className="text-blue underline">Contact us</Link>.</p>
      </div>
    </div>
  );
}

export default function FAQPage() {
  return (
    <main>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "FAQ", href: "/faq" }]} />
      <section className="bg-white py-8 md:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <header className="mb-6 border-b border-[#e5e7eb] pb-5">
            <h1 className="text-3xl font-bold text-dark">Frequently Asked Questions</h1>
            <p className="mt-2 text-sm text-dark">Find answers to common questions about our products, orders, shipping and services.</p>
          </header>
          <Suspense fallback={<p className="py-4 text-sm">Loading frequently asked questions…</p>}><FAQContent /></Suspense>
        </div>
      </section>
    </main>
  );
}
