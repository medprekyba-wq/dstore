import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/Common/Breadcrumb";
import FAQSection from "@/components/FAQ/FAQSection";
import { getPageFAQs } from "@/lib/faq";
import PolicyJsonLd from "@/components/Common/PolicyJsonLd";
import { organizationJsonLd, SITE_URL } from "@/lib/structured-data/organization";
import { RETURN_DAYS } from "@/lib/structured-data/returns";

export const metadata: Metadata = {
  title: "Returns & Refunds | DiagnoStore",
  description: "Our worldwide 30-day return policy and return shipping conditions.",
  alternates: { canonical: `${SITE_URL}/returns-refunds` },
};

const headings = [
  { id: "return-period", label: "1. Return period" },
  { id: "return-conditions", label: "2. Return conditions" },
  { id: "return-shipping", label: "3. Return shipping" },
  { id: "request-return", label: "4. How to request a return" },
  { id: "refunds", label: "5. Refunds" },
];

async function ReturnsFAQs() {
  const faqItems = await getPageFAQs("returns-refunds");
  return <FAQSection items={faqItems} />;
}

export default function Page() {
  return (
    <main>
      <PolicyJsonLd data={organizationJsonLd("returns")} />
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Returns & Refunds", href: "/returns-refunds" }]} />
      <section className="bg-white py-8 md:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <header className="mb-6 border-b border-[#e5e7eb] pb-5">
            <h1 className="text-3xl font-bold text-dark">Returns &amp; Refunds</h1>
            <p className="mt-2 text-sm text-dark">Our worldwide return policy and return shipping conditions.</p>
          </header>
          <div className="grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
              <nav aria-label="Contents" className="py-2">
                <h2 className="mb-2 font-semibold text-dark">Contents</h2>
                <ul className="space-y-2 text-sm">
                  {headings.map(h => <li key={h.id}><a className="hover:text-blue" href={`#${h.id}`}>{h.label}</a></li>)}
                </ul>
              </nav>
            </aside>
            <article className="prose prose-base max-w-none prose-headings:scroll-mt-32 prose-h2:mt-0 prose-h2:mb-2 prose-h2:text-xl prose-p:my-2">
              <section id="return-period" className="scroll-mt-32 border-b border-[#e5e7eb] pb-4">
                <h2>{headings[0].label}</h2>
                <p>Our worldwide return policy allows eligible items to be returned within <strong>{RETURN_DAYS} calendar days</strong> of delivery.</p>
              </section>
              <section id="return-conditions" className="scroll-mt-32 border-b border-[#e5e7eb] py-4">
                <h2>{headings[1].label}</h2>
                <p>Items should be unused, subject to applicable statutory rights and exceptions. No restocking fee applies. Statutory consumer rights are not restricted by this policy.</p>
              </section>
              <section id="return-shipping" className="scroll-mt-32 border-b border-[#e5e7eb] py-4">
                <h2>{headings[2].label}</h2>
                <p>Returns may be sent by post or courier. Customers pay return shipping for change-of-mind returns. We cover return shipping for defective or incorrectly delivered goods.</p>
              </section>
              <section id="request-return" className="scroll-mt-32 border-b border-[#e5e7eb] py-4">
                <h2>{headings[3].label}</h2>
                <p>Please <Link href="/contact">contact our customer support team</Link> with your order details to arrange the return and obtain instructions.</p>
              </section>
              <section id="refunds" className="scroll-mt-32 pt-4">
                <h2>{headings[4].label}</h2>
                <p>Refunds are handled in accordance with applicable law and our <Link href="/terms-condition">Terms and Conditions</Link>.</p>
              </section>
            </article>
          </div>
        </div>
      </section>
      <Suspense fallback={null}><ReturnsFAQs /></Suspense>
    </main>
  );
}
