import "../../app/css/faq.css";
import { sanitizeFaqHtml } from "@/lib/sanitize-html";
export type FAQItem = { id: string; question: string; answer: string; group: string | null };
export default function FAQAccordion({ items }: { items: FAQItem[] }) {
  return <div className="flex flex-col gap-3">{items.map(item => (
    <details key={item.id} className="group rounded-lg border border-gray-3 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium text-dark hover:text-blue [&::-webkit-details-marker]:hidden">
        <span>{item.question}</span><span aria-hidden="true" className="shrink-0 text-xl"><span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span></span>
      </summary>
      <div className="faq-answer px-5 pb-5 text-sm leading-relaxed overflow-x-auto [&_p]:mb-3 [&_a]:text-blue [&_a]:underline [&_a]:break-words [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_img]:max-w-full [&_img]:h-auto [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_th]:border [&_td]:p-2 [&_th]:p-2 [&_h2]:font-semibold [&_h3]:font-semibold" dangerouslySetInnerHTML={{ __html: sanitizeFaqHtml(item.answer) }} />
    </details>
  ))}</div>;
}
