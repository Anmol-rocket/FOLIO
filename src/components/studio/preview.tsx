"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type Device = "desktop" | "tablet" | "mobile";
export const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, tablet: 820, mobile: 390 };

/**
 * Renders the exact static HTML that will be exported inside a sandboxed
 * iframe, scaled to fit the available space, and keeps the scroll position
 * stable while the user edits.
 *
 * The document is loaded from a blob: URL rather than `srcdoc`. A srcdoc
 * document resolves "#section" links against the *parent* page URL, so an
 * in-page link (Contact, Scroll, nav items) would load the studio app inside
 * the preview. A blob document owns its URL, so anchors scroll as they should.
 */
export function Preview({ html, device }: { html: string; device: Device }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const scrollY = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!html) return;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    setSrc(url);
    return () => {
      // Give the iframe a moment to swap documents before releasing the old one.
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
  }, [html]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On an actual phone, the "mobile" preview fills the screen edge-to-edge (no fake device frame).
  const native = device === "mobile" && size.w > 0 && size.w < 520;
  const width = native ? size.w : DEVICE_WIDTH[device];
  const pad = device === "desktop" || native ? 0 : 48;
  const scale = native ? 1 : size.w ? Math.min(1, (size.w - pad) / width) : 1;
  const frameH = native
    ? size.h
    : device === "mobile"
      ? Math.min(size.h - 48, 844 * scale) / scale
      : (size.h - (device === "desktop" ? 0 : 48)) / scale;

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      {size.w > 0 && src && (
        <div
          className={`absolute left-1/2 top-1/2 origin-center overflow-hidden bg-white transition-[width] duration-300 ${
            device === "desktop" || native ? "" : "rounded-[28px] shadow-float ring-1 ring-black/10"
          } ${device === "mobile" && !native ? "ring-[10px] ring-ink-deep" : ""}`}
          style={{ width, height: frameH, transform: `translate(-50%, -50%) scale(${scale})` }}
        >
          <iframe
            ref={frame}
            title="Portfolio preview"
            src={src}
            sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-to-custom-protocols"
            className="h-full w-full border-0"
            onLoad={() => {
              try {
                const win = frame.current?.contentWindow;
                if (!win) return;
                win.scrollTo({ top: scrollY.current, behavior: "instant" });
                // Track scroll so the next re-render (after an edit) restores it.
                win.addEventListener("scroll", () => (scrollY.current = win.scrollY), { passive: true });
              } catch {
                /* ignore */
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
