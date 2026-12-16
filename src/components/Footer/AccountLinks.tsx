import Link from "next/link";

const accountLinks = [
  { label: "Login / Register", href: "/signin" },
];

export default function AccountLinks() {
  return (
    <div className="flex min-w-0 flex-col gap-1 lg:items-end lg:text-right">
      <ul className="flex min-w-0 flex-col gap-1 lg:items-end lg:text-right">
        {accountLinks.map((link) => (
          <li key={link.href}>
            <Link
              className="text-base duration-200 ease-out hover:text-blue"
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        ))}
        <li className="flex items-baseline gap-2">
          <Link className="text-base duration-200 ease-out hover:text-blue" href="/cart">
            Cart
          </Link>
          <span aria-hidden="true">|</span>
          <Link className="text-base duration-200 ease-out hover:text-blue" href="/wishlist">
            Wishlist
          </Link>
        </li>
      </ul>
    </div>
  );
}
