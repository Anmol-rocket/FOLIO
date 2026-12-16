"use client";

import { useEffect, useState } from "react";
import { cleanProfile } from "@/lib/render";
import { decodeShare } from "@/lib/share";
import type { PortfolioSettings, Profile } from "@/lib/types";
import { fontFaceCss, getTemplate } from "@/templates";

type State = { status: "loading" } | { status: "invalid" } | { status: "ok"; profile: Profile; settings: PortfolioSettings };

/**
 * Renders a portfolio straight from the URL fragment (#…). Nothing is fetched
 * from a server — the link itself carries the compressed portfolio.
 */
export function SharedPortfolio() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const read = () => {
      const decoded = window.location.hash.length > 1 ? decodeShare(window.location.hash) : null;
      setState(decoded ? { status: "ok", profile: cleanProfile(decoded.profile), settings: decoded.settings } : { status: "invalid" });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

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
      <Template profile={state.profile} settings={state.settings} />
    </>
  );
}
