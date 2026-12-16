"use client";

import { resolveAvatar } from "@/lib/avatars";
import { useEffect, useRef, useState } from "react";
import { cleanProfile } from "@/lib/render";
import { decodeShare } from "@/lib/share";
import type { PortfolioSettings, Profile } from "@/lib/types";
import { fontFaceCss, getTemplate } from "@/templates";

type State = { status: "loading" } | { status: "invalid" } | { status: "ok"; profile: Profile; settings: PortfolioSettings };

/**
 * Renders a portfolio straight from the URL fragment (#…). Nothing is fetched
 * from a server — the link itself carries the compressed portfolio.
 *
 * Because the fragment holds the data, the templates' in-page links
 * (#about, #contact, "Scroll", …) must not replace it. Those clicks are
 * intercepted and turned into smooth scrolling, so the share URL never changes.
 */
export function SharedPortfolio() {
  const [state, setState] = useState<State>({ status: "loading" });
  const loaded = useRef(false);

  useEffect(() => {
    const read = () => {
      const hash = window.location.hash;
      const decoded = hash.length > 1 ? decodeShare(hash) : null;
      if (decoded) {
        loaded.current = true;
        setState({ status: "ok", profile: cleanProfile(decoded.profile), settings: decoded.settings });
      } else if (!loaded.current) {
        setState({ status: "invalid" });
      }
      // A short, non-data hash after load (e.g. typed manually) is simply ignored.
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (state.status !== "ok") return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!link) return;
      e.preventDefault();
      const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
      const target = id === "top" || !id ? document.body : document.getElementById(id);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (target === document.body) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      else target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (target instanceof HTMLElement && target !== document.body) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [state.status]);

  if (state.status === "loading") return null;
  if (state.status === "invalid") {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Helvetica, Arial, sans-serif", padding: 24, textAlign: "center", color: "#1c1e21" }}>
        <div>
          <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>This portfolio link is incomplete</h1>
          <p style={{ color: "#5d6c7b", margin: "0 0 24px" }}>The link may have been cut off when it was copied. Ask the owner to share it again.</p>
          <a href="/" style={{ background: "#000", color: "#fff", padding: "14px 30px", borderRadius: 100, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
            Create your own portfolio
          </a>
        </div>
      </main>
    );
  }

  const tpl = getTemplate(state.settings.template);
  const Template = tpl.Component;
  return (
    <>
      <title>{state.profile.name ? `${state.profile.name} — Portfolio` : "Portfolio"}</title>
      <style dangerouslySetInnerHTML={{ __html: fontFaceCss(tpl.fonts, (f) => `/fonts/${f}`) + tpl.css(state.settings.accent) }} />
      <Template
        profile={state.profile}
        settings={state.settings}
        avatar={resolveAvatar(state.settings.avatar, tpl.avatar, state.profile.name, (f) => `/avatars/${f}`)}
      />
    </>
  );
}
