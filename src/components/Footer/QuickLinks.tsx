import Link from "next/link";

const quickLinks = [
  { label: "Shipping & Delivery", href: "/terms-condition#shipping-delivery" },
  { label: "Returns & Refunds", href: "/returns-refunds" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact Us", href: "/contact" },
];

export default function QuickLinks() {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
      <h2 className="shrink-0 text-base font-bold text-dark">
        Help & Support:
      </h2>
      <ul className="flex min-w-0 flex-row flex-wrap items-baseline gap-x-6 gap-y-1">
        {quickLinks.map((link) => (
          <li key={link.href}>
            <Link
              className="text-base duration-200 ease-out hover:text-blue"
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
