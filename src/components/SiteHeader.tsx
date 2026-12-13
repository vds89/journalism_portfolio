"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/articoli", label: "Articoli" },
  { href: "/podcast", label: "Podcast" },
  { href: "/#altri-progetti", label: "Altri progetti" },
  { href: "/chi-sono", label: "Chi sono" },
  { href: "/contatti", label: "Contatti" },
];

export function SiteHeader({ showProjects = true }: { showProjects?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand">Ilaria Ferrari</Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((v) => !v)}>
          {open ? "Chiudi" : "Menu"}
        </button>
        <nav aria-label="Principale">
          <ul id="main-nav" className="nav-list" data-open={open}>
            {links.filter((l) => showProjects || l.href !== "/#altri-progetti").map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={pathname === l.href ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

