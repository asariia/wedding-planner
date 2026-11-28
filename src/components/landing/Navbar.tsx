import Link from "next/link";

const links = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-cream/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl">
          <span aria-hidden>💍</span>
          <span>
            wed<span className="italic text-blush-deep">planner</span>
          </span>
        </Link>
        <ul className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#countdown"
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          Mulai Gratis
        </a>
      </nav>
    </header>
  );
}
