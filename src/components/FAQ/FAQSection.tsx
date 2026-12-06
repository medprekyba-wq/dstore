import FAQAccordion, { type FAQItem } from "./FAQAccordion";
export default function FAQSection({ items, title = "Frequently Asked Questions", grouped = false, showTitle = true }: { items: FAQItem[]; title?: string; grouped?: boolean; showTitle?: boolean }) {
  if (!items.length) return null;
  const groups = new Map<string, FAQItem[]>();
  for (const item of items) {
    const group = item.group?.trim() || "General Questions";
    groups.set(group, [...(groups.get(group) || []), item]);
  }
  return <section className="faq-section py-8 w-full max-w-7xl mx-auto px-4 sm:px-8">
    {showTitle && <h2 className="mb-6 text-2xl font-semibold text-dark">{title}</h2>}
    {grouped ? <div className="flex flex-col gap-8">{Array.from(groups, ([group, entries]) => <div key={group}><h3 className="mb-4 text-lg font-semibold text-dark">{group}</h3><FAQAccordion items={entries} /></div>)}</div> : <FAQAccordion items={items} />}
  </section>;
}
