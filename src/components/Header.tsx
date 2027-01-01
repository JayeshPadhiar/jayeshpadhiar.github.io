import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const tabs = [
  { name: "shippin.io", href: "/shippin.io" },
  { name: "Writing", href: "/posts" },
  { name: "Books", href: "/books" },
  { name: "Now", href: "/now" },
  { name: "Resume", href: "/resume" },
  { name: "Contact", href: "/#contact" },
];

export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="site-name">Jayesh Padhiar</Link>
      <nav aria-label="Primary" className="site-nav">
        {tabs.map((tab) => (
          <Link key={tab.name} href={tab.href}>
            {tab.name}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
