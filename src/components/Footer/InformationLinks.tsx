import Link from "next/link";

const informationLinks = [
  { label: "Terms & Conditions", href: "/terms-condition" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Sitemap", href: "/sitemap" },
];

export default function InformationLinks() {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
      <h2 className="shrink-0 text-base font-bold text-dark">
        Information:
      </h2>
      <ul className="flex min-w-0 flex-row flex-wrap items-baseline gap-x-6 gap-y-1">
        {informationLinks.map((link) => (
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
