"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { bookingHref } from "@/lib/links";
import { Arrow } from "@/components/ui/Arrow";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const items = site.nav.filter((n) => n.enabled);
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  // Mark the section in view. Only on the home page, where the nav links point at sections.
  useEffect(() => {
    setActive(null);
    if (pathname !== "/") return;
    const ids = items.map((n) => n.href.split("#")[1]).filter(Boolean);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const inView = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id));
        setActive(ids.find((id) => inView.has(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="nav" data-home={pathname === "/"} data-paper={pathname.startsWith("/systems")} data-scrolled={scrolled} data-open={open}>
      <div className="wrap flex h-full items-center justify-between">
        <Link href="/" className="wordmark" onClick={() => setOpen(false)} aria-label={`${site.name}, home`}>
          {site.name}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {items.map((n) => (
            <Link key={n.label} href={n.href} className="nav-link" aria-current={active === n.href.split("#")[1] ? "true" : undefined}>{n.label}</Link>
          ))}
          <a href={bookingHref()} target="_blank" rel="noopener" className="btn btn-primary btn-sm">
            Book a call <Arrow />
          </a>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            {open ? (
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            ) : (
              <path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="mobile-menu lg:hidden">
          <nav aria-label="Mobile" className="wrap flex h-full flex-col justify-between pb-10 pt-4">
            <ul>
              {items.map((n) => (
                <li key={n.label} className="border-b border-[var(--line)]">
                  <Link href={n.href} onClick={() => setOpen(false)} className="block py-4 text-[1.5rem] font-medium leading-tight">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <a href={bookingHref()} target="_blank" rel="noopener" onClick={() => setOpen(false)} className="btn btn-primary self-start">
              Book a call <Arrow />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
