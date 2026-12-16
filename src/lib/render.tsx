import { renderToStaticMarkup } from "react-dom/server";
import { fontFaceCss, getTemplate } from "@/templates";
import type { PortfolioSettings, Profile } from "./types";
import { resolveAvatar } from "./avatars";

const t = (s: string) => (s ?? "").trim();
const tl = (a: string[]) => (a ?? []).map(t).filter(Boolean);

/** Trim whitespace and drop empty items left over from editing. */
export function cleanProfile(p: Profile): Profile {
  return {
    ...p,
    name: t(p.name),
    headline: t(p.headline),
    about: t(p.about),
    contact: { email: t(p.contact.email), phone: t(p.contact.phone), location: t(p.contact.location) },
    links: p.links.filter((l) => t(l.url)).map((l) => ({ ...l, url: /^(https?:|mailto:)/i.test(t(l.url)) ? t(l.url) : `https://${t(l.url)}`, label: t(l.label) || t(l.url) })),
    experience: p.experience.map((e) => ({ ...e, role: t(e.role), company: t(e.company), location: t(e.location), startDate: t(e.startDate), endDate: t(e.endDate), bullets: tl(e.bullets) })),
    education: p.education.map((e) => ({ ...e, institution: t(e.institution), degree: t(e.degree), location: t(e.location), startDate: t(e.startDate), endDate: t(e.endDate), grade: t(e.grade), details: tl(e.details) })),
    projects: p.projects.map((x) => ({ ...x, name: t(x.name), description: t(x.description), link: t(x.link) && !/^https?:/i.test(t(x.link)) ? `https://${t(x.link)}` : t(x.link), date: t(x.date), tech: tl(x.tech), bullets: tl(x.bullets) })),
    skills: p.skills.map((g) => ({ category: t(g.category), items: tl(g.items) })).filter((g) => g.items.length),
    certifications: p.certifications.map((c) => ({ ...c, title: t(c.title), issuer: t(c.issuer), date: t(c.date), link: t(c.link) })).filter((c) => c.title),
    achievements: tl(p.achievements),
    extras: p.extras.map((x) => ({ title: t(x.title) || "More", items: tl(x.items) })).filter((x) => x.items.length),
  };
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "P";
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/**
 * Renders a complete, self-contained static website (one HTML file, zero JS)
 * for the given profile + template. Used for the live preview iframe and the
 * "Download website" export, so what you see is exactly what you ship.
 */
export interface RenderOptions {
  /** Base URL for font files (preview). Ignored for files present in `inlineFonts`. */
  fontBase?: string;
  /** file name → data: URI, used by the export so the HTML has zero external requests. */
  inlineFonts?: Record<string, string>;
  /** Base URL for /public/avatars images (preview). */
  assetBase?: string;
  /** avatar file name → data: URI (export). */
  inlineAssets?: Record<string, string>;
}

export function renderPortfolioHtml(rawProfile: Profile, settings: PortfolioSettings, opts: RenderOptions = {}): string {
  const profile = cleanProfile(rawProfile);
  const fontBase = opts.fontBase ?? "/fonts/";
  const tpl = getTemplate(settings.template);
  const accent = /^#[0-9a-f]{3,8}$/i.test(settings.accent) ? settings.accent : tpl.accents[0];
  const assetBase = opts.assetBase ?? "/avatars/";
  const avatar = resolveAvatar(settings.avatar, tpl.avatar, profile.name, (f) => opts.inlineAssets?.[f] ?? assetBase + f);
  const body = renderToStaticMarkup(<tpl.Component profile={profile} settings={{ ...settings, accent }} avatar={avatar} />);
  const title = profile.name ? `${profile.name}${profile.headline ? ` — ${profile.headline}` : ""}` : "Portfolio";
  const description = (profile.about || profile.headline || "Personal portfolio").slice(0, 160);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="profile">${avatar && /^https?:/.test(avatar.src) ? `\n<meta property="og:image" content="${escapeHtml(avatar.src)}">` : ""}
<meta name="theme-color" content="${accent}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='32' fill='${accent}'/><text x='32' y='42' text-anchor='middle' font-family='Arial,sans-serif' font-size='28' font-weight='700' fill='#fff'>${escapeHtml(initialsOf(profile.name))}</text></svg>`)}">
<meta name="generator" content="Folio by Work2Hire — resume to portfolio">
<style>${fontFaceCss(tpl.fonts, (f) => opts.inlineFonts?.[f] ?? fontBase + f)}
${tpl.css(accent)}</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function portfolioFileName(profile: Profile): string {
  const slug = (profile.name || "my")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return `${slug || "my"}-portfolio.html`;
}
