"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { setPreferredTemplate } from "@/lib/store";
import type { TemplateId } from "@/lib/types";

/** "Use this template" — remembers the choice and takes the visitor to the upload panel. */
export function UseTemplateButton({ id, name }: { id: TemplateId; name: string }) {
  return (
    <button
      type="button"
      className="btn-ghost btn-sm mt-5"
      onClick={() => {
        setPreferredTemplate(id);
        document.getElementById("upload")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      Use {name} <ArrowRight size={15} />
    </button>
  );
}

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#templates", label: "Templates" },
  { href: "#how", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

/** Compact navigation drawer for phones (the pill-tab nav is hidden below 768px). */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (panel.current && !panel.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <div ref={panel} className="relative md:hidden">
      <button
        type="button"
        className="icon-btn border border-hairline"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-hairline-soft bg-canvas p-2 shadow-panel animate-fade">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-4 py-3 text-[15px] font-bold text-ink-deep hover:bg-soft">
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}
