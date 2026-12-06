import Link from "next/link";
import PolicyJsonLd from "@/components/Common/PolicyJsonLd";
import { organizationJsonLd, SITE_URL } from "@/lib/structured-data/organization";
import { SHIPPING_CONFIG } from "@/lib/shipping-config";
import FAQSection from "@/components/FAQ/FAQSection";
import { getPageFAQs } from "@/lib/faq";
import { Metadata } from "next";

import { getSiteName } from "@/get-api-data/seo-setting";
import { getTermsConditions } from "@/get-api-data/terms-condition";
import Breadcrumb from "@/components/Common/Breadcrumb";

export const generateMetadata = async (): Promise<Metadata> => {
  const site_name = await getSiteName();
  return {
    title: `Terms and Conditions | ${site_name}`,
    description: `Terms and conditions, shipping rates and delivery information for ${site_name}`,
    alternates: { canonical: `${SITE_URL}/terms-condition` },
  };
};

const SHIPPING_HEADING = /<h2\b[^>]*>\s*5\.\s*Shipping\s+and\s+Delivery\s*<\/h2>/i;

function ShippingDetails() {
  return (
    <section id="shipping-delivery" className="scroll-mt-32">
      <h2>5. Shipping and Delivery</h2>
      <p>We dispatch orders from Lithuania and ship worldwide, subject to temporary postal or courier restrictions. Orders are normally prepared within {SHIPPING_CONFIG.handling.min}–{SHIPPING_CONFIG.handling.max} business days, in addition to transit time.</p>
      <div className="grid gap-4 sm:grid-cols-2 not-prose my-4">
        <div className="rounded-md border border-[#e5e7eb] p-3">
          <h3 className="font-semibold mb-2">Standard shipping rates (USD)</h3>
          <dl>{SHIPPING_CONFIG.rates.map(r => <div key={r.min} className="flex justify-between gap-3 border-b border-[#e5e7eb] last:border-b-0 py-2 text-sm"><dt>{r.label}</dt><dd className="font-medium">${r.price.toFixed(2)}</dd></div>)}</dl>
        </div>
        <div className="rounded-md border border-[#e5e7eb] p-3">
          <h3 className="font-semibold mb-2">Estimated transit times</h3>
          <dl>{SHIPPING_CONFIG.regions.map(r => <div key={r.name} className="flex justify-between gap-3 border-b border-[#e5e7eb] last:border-b-0 py-2 text-sm"><dt>{r.name}</dt><dd className="font-medium text-right">{r.min}–{r.max} business days</dd></div>)}</dl>
        </div>
      </div>
      <p>Delivery times are estimates unless expressly agreed otherwise. Delays may occur due to carriers, customs, holidays or other circumstances beyond our reasonable control. Tracking information is emailed after dispatch. Express shipping is available by arrangement; please <Link href="/contact">contact us</Link>. Transfer of risk is governed by applicable consumer and contract law.</p>
      <h3>Customs, duties and taxes</h3>
      <p>Orders within the EU are not subject to import customs duties. For US shipments, applicable import customs duties are prepaid by us at dispatch. For other destinations, local duties, taxes and clearance fees may apply. We take legally permitted measures to minimize import costs. Duty-free thresholds vary by country.</p>
    </section>
  );
}

const TermsConditionPage = async () => {
  const [termsData, faqItems, shippingFAQs] = await Promise.all([
    getTermsConditions(), getPageFAQs("terms-condition"), getPageFAQs("shipping-delivery"),
  ]);
  const termsItem = termsData[0] || null;
  const html = termsItem?.description || "";
  const hasMarker = SHIPPING_HEADING.test(html);
  const [before, after = ""] = hasMarker ? html.split(SHIPPING_HEADING) : [html, ""];
  const headings: { id: string; label: string }[] = [];
  function addAnchors(content: string, prefix: string) {
    return content.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi, (_, attrs: string, inner: string) => {
      const id = `terms-${prefix}-${headings.length + 1}`;
      const label = inner.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
      headings.push({ id, label });
      return `<h2${attrs.replace(/\s+id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")} id="${id}">${inner}</h2>`;
    });
  }
  const first = addAnchors(before, "a");
  headings.push({ id: "shipping-delivery", label: hasMarker ? "5. Shipping and Delivery" : "Shipping and Delivery" });
  const last = addAnchors(after, "b");
  return (
    <main>
      <PolicyJsonLd data={organizationJsonLd("shipping")} />
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Terms and Conditions", href: "/terms-condition" }]} />
      <section className="bg-white py-8 md:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <header className="mb-6 border-b border-[#e5e7eb] pb-5">
            <h1 className="text-3xl font-bold text-dark">{termsItem?.title || "Terms and Conditions"}</h1>
            {termsItem?.subtitle && <p className="mt-2 text-sm text-dark">{termsItem.subtitle}</p>}
          </header>
          <div className="grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
              <nav aria-label="Contents" className="py-2">
                <h2 className="mb-2 font-semibold text-dark">Contents</h2>
                <ul className="space-y-2 text-sm">{headings.map(h => <li key={h.id}><a className="hover:text-blue" href={`#${h.id}`}>{h.label}</a></li>)}</ul>
              </nav>
            </aside>
            <article className="prose prose-base max-w-none prose-headings:scroll-mt-32 prose-h2:mt-6 prose-h2:mb-2 prose-h2:text-xl prose-h3:text-base prose-p:my-2 prose-li:my-1 prose-ul:my-2 prose-hr:border-[#e5e7eb] prose-thead:border-[#e5e7eb] prose-tr:border-[#e5e7eb]">
              <div dangerouslySetInnerHTML={{ __html: first }} />
              <ShippingDetails />
              {last && <div dangerouslySetInnerHTML={{ __html: last }} />}
            </article>
          </div>
        </div>
      </section>
      <FAQSection items={[...faqItems, ...shippingFAQs]} />
    </main>
  );
};

export default TermsConditionPage;
