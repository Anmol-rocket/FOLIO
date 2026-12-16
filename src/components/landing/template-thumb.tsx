"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import demo from "@/lib/demo-profile.json";
import { renderPortfolioHtml } from "@/lib/render";
import { ProfileSchema, type TemplateId } from "@/lib/types";
import { getTemplate } from "@/templates";

const demoProfile = ProfileSchema.parse(demo);
const VIEWPORT_H = 2600;

/**
 * A live, scaled-down render of a template using the synthetic demo resume.
 * It renders only once scrolled near (keeps the landing page fast), and
 * hovering the parent card (`.group`) slowly scrolls through the page.
 */
export function TemplateThumb({ id, scale = 0.32, height = 300 }: { id: TemplateId; scale?: number; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const html = useMemo(
    () => (visible ? renderPortfolioHtml(demoProfile, { template: id, accent: getTemplate(id).accents[0], hidden: [] }) : ""),
    [id, visible],
  );
  const travel = Math.max(0, VIEWPORT_H * scale - height);

  return (
    <div ref={ref} className="pointer-events-none relative overflow-hidden" style={{ height }} aria-hidden="true">
      {visible && (
        <div
          className="absolute inset-x-0 top-0 animate-fade transition-transform duration-[5000ms] ease-in-out group-hover:[transform:translateY(var(--travel))]"
          style={{ ["--travel" as string]: `-${travel}px` }}
        >
          <iframe
            title={`${id} template preview`}
            srcDoc={html}
            tabIndex={-1}
            sandbox="allow-same-origin"
            className="origin-top-left border-0"
            style={{ width: `${100 / scale}%`, height: VIEWPORT_H, transform: `scale(${scale})` }}
          />
        </div>
      )}
    </div>
  );
}
