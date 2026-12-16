"use client";

import { renderPortfolioHtml, portfolioFileName } from "./render";
import type { PortfolioSettings, Profile } from "./types";
import { getTemplate } from "@/templates";

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Builds the fully self-contained website (fonts embedded as data URIs) and downloads it. */
export async function downloadWebsite(profile: Profile, settings: PortfolioSettings): Promise<string> {
  const tpl = getTemplate(settings.template);
  const inlineFonts: Record<string, string> = {};
  await Promise.all(
    tpl.fonts.map(async (f) => {
      try {
        const res = await fetch(`/fonts/${f.file}`);
        if (res.ok) inlineFonts[f.file] = await blobToDataUrl(await res.blob());
      } catch {
        /* falls back to system fonts */
      }
    }),
  );
  const html = renderPortfolioHtml(profile, settings, { inlineFonts, fontBase: "fonts/" });
  const name = portfolioFileName(profile);
  download(new Blob([html], { type: "text/html;charset=utf-8" }), name);
  return name;
}

export function downloadJson(profile: Profile) {
  const name = portfolioFileName(profile).replace(/\.html$/, ".json");
  download(new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" }), name);
  return name;
}
