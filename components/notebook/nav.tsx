"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

export type NavItem = { id: string; label: string };

export function Nav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  // Highlight the section in the middle of the viewport.
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-4">
      <nav aria-label="Main" className="mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-full border-2 border-ink bg-paper-sheet/90 py-1.5 pl-5 pr-1.5 shadow-sticker backdrop-blur-md">
        <a href="#top" className="font-hand text-[1.7rem] font-bold leading-none" aria-label="Ukanna, back to top">
          ukanna<span className="text-brand">.</span>
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined} className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${active === item.id ? "bg-sticker-yellow" : "hover:bg-ink/5"}`}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <a href="#contact" className="btn-ink py-2">Say hello</a>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="mx-auto mt-2 max-w-4xl rounded-[14px] border-2 border-ink bg-paper-sheet p-2 shadow-card lg:hidden">
          <ul className="grid grid-cols-2 gap-1">
            {items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={() => setOpen(false)} className={`block rounded-full px-4 py-2.5 font-medium ${active === item.id ? "bg-sticker-yellow" : "hover:bg-ink/5"}`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
