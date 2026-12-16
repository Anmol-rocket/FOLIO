import type { ReactNode } from "react";
import type { LinkKind, PortfolioSettings, Profile, SectionKey } from "@/lib/types";
import type { ResolvedAvatar } from "@/lib/avatars";

/**
 * Helpers shared by every portfolio template. Templates are pure, JS-free
 * React components so they can be server-rendered to a static HTML file.
 */

export interface TemplateProps {
  profile: Profile;
  settings: PortfolioSettings;
  /** Hero illustration (already resolved to a URL / data URI), or null when hidden. */
  avatar?: ResolvedAvatar | null;
}

/** Hero illustration with intrinsic size (no layout shift) and a real alt text. */
export function Avatar({ a, className, eager = true }: { a: ResolvedAvatar; className?: string; eager?: boolean }) {
  return (
    <img
      src={a.src}
      alt={a.alt}
      width={a.width}
      height={a.height}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={{ background: a.shape === "frame" || a.shape === "scene" ? a.tone : undefined }}
    />
  );
}

export type Visibility = Record<SectionKey, boolean>;

/** A section is shown only if it has real content AND the user hasn't hidden it. */
export function visibility(p: Profile, s: PortfolioSettings): Visibility {
  const hidden = new Set(s.hidden);
  const has: Visibility = {
    about: Boolean(p.about.trim()),
    experience: p.experience.some((e) => e.role || e.company),
    projects: p.projects.some((x) => x.name),
    skills: p.skills.some((g) => g.items.length),
    education: p.education.some((e) => e.institution || e.degree),
    certifications: p.certifications.some((c) => c.title),
    achievements: p.achievements.some(Boolean),
    extras: p.extras.some((x) => x.items.length),
    contact: Boolean(p.contact.email || p.contact.phone || p.links.length),
  };
  return Object.fromEntries(Object.entries(has).map(([k, v]) => [k, v && !hidden.has(k as SectionKey)])) as Visibility;
}

export const NAV_LABELS: Partial<Record<SectionKey, string>> = {
  about: "About",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  contact: "Contact",
};

export function navItems(v: Visibility): Array<{ id: SectionKey; label: string }> {
  return (Object.keys(NAV_LABELS) as SectionKey[]).filter((k) => v[k]).map((k) => ({ id: k, label: NAV_LABELS[k]! }));
}

export function dateRange(start?: string, end?: string): string {
  if (start && end) return `${start} – ${end}`;
  return start || end || "";
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "✦";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

export function telHref(phone: string): string {
  return "tel:" + phone.replace(/[^\d+]/g, "");
}

export function allSkills(p: Profile): string[] {
  const seen = new Set<string>();
  return p.skills.flatMap((g) => g.items).filter((s) => {
    const k = s.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function aboutParagraphs(about: string): string[] {
  return about
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Counts derived purely from parsed data (never invented). */
export function stats(p: Profile, v: Visibility): Array<{ value: number; label: string }> {
  const out: Array<{ value: number; label: string }> = [];
  if (v.experience) out.push({ value: p.experience.length, label: p.experience.length === 1 ? "Role" : "Roles" });
  if (v.projects) out.push({ value: p.projects.length, label: p.projects.length === 1 ? "Project" : "Projects" });
  if (v.skills) out.push({ value: allSkills(p).length, label: "Skills" });
  if (v.certifications) out.push({ value: p.certifications.length, label: p.certifications.length === 1 ? "Certification" : "Certifications" });
  return out.slice(0, 3);
}

export const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/* ---------------------------------------------------------------- */
/* Inline icons (no icon font, so exported HTML stays self-contained) */
/* ---------------------------------------------------------------- */

type IconProps = { size?: number; className?: string };
const svg = (path: ReactNode, { size = 18, className }: IconProps, fill = false) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {path}
  </svg>
);

export const Icon = {
  mail: (p: IconProps = {}) => svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>, p),
  phone: (p: IconProps = {}) =>
    svg(<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />, p),
  pin: (p: IconProps = {}) => svg(<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" /><circle cx="12" cy="10" r="3" /></>, p),
  arrow: (p: IconProps = {}) => svg(<><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>, p),
  down: (p: IconProps = {}) => svg(<><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>, p),
  globe: (p: IconProps = {}) => svg(<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>, p),
  link: (p: IconProps = {}) => svg(<><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>, p),
  award: (p: IconProps = {}) => svg(<><circle cx="12" cy="8" r="6" /><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1" /></>, p),
  cap: (p: IconProps = {}) => svg(<><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>, p),
  brief: (p: IconProps = {}) => svg(<><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>, p),
  star: (p: IconProps = {}) => svg(<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />, p),
  github: (p: IconProps = {}) =>
    svg(<path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />, p, true),
  linkedin: (p: IconProps = {}) =>
    svg(<path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" />, p, true),
  x: (p: IconProps = {}) => svg(<path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.8 2.3h7l4.8 6.4 5.6-6.4zm-1.2 17.9h1.9L7.1 4.2H5.1L17 20.2z" />, p, true),
  code: (p: IconProps = {}) => svg(<><path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" /></>, p),
};

export function LinkIcon({ kind, size = 18 }: { kind: LinkKind; size?: number }) {
  switch (kind) {
    case "github":
      return Icon.github({ size });
    case "linkedin":
      return Icon.linkedin({ size });
    case "twitter":
      return Icon.x({ size });
    case "leetcode":
    case "codeforces":
    case "stackoverflow":
    case "kaggle":
      return Icon.code({ size });
    case "portfolio":
      return Icon.globe({ size });
    default:
      return Icon.link({ size });
  }
}

/**
 * Subtle, CSS-only motion: elements fade/slide in as they scroll into view
 * (scroll-driven animations) and a thin reading-progress bar tracks the page.
 * No JavaScript — browsers without support simply show everything statically,
 * and users who prefer reduced motion get no animation at all.
 */
export function motionCss(revealSelectors: string, staggerSelectors = ""): string {
  return `
.progress{display:none}
@keyframes reveal-in{from{translate:0 48px;scale:.97}to{translate:0 0;scale:1}}
@keyframes reveal-fade{from{opacity:0}to{opacity:1}}
@keyframes progress-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:no-preference){
  @supports (animation-timeline:view()){
    ${revealSelectors}{animation:reveal-in linear both;animation-timeline:view();animation-range:entry 0% entry 55%}
    ${staggerSelectors ? `${staggerSelectors}{animation:reveal-in linear both;animation-timeline:view();animation-range:entry 5% entry 70%}` : ""}
    .progress{display:block;position:fixed;inset:0 0 auto 0;height:3px;background:var(--accent);transform-origin:0 50%;animation:progress-grow linear both;animation-timeline:scroll(root);z-index:1000;pointer-events:none}
  }
}
@media print{.progress{display:none!important}*{animation:none!important}}
`;
}

/** Thin scroll-progress bar (pure CSS; hidden where unsupported). */
export function ProgressBar() {
  return <div className="progress" aria-hidden="true" />;
}

/** Base CSS every template shares (reset, motion, print). */
export const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
img,svg{display:block;max-width:100%}
a{color:inherit}
ul{margin:0;padding:0}
h1,h2,h3,h4,p{margin:0}
section[id]{scroll-margin-top:88px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.rise{animation:rise .7s cubic-bezier(.2,.7,.2,1) both}
.rise-2{animation-delay:.08s}.rise-3{animation-delay:.16s}.rise-4{animation-delay:.24s}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.rise{animation:none}*{transition:none!important}}
@media print{nav,.no-print{display:none!important}section{break-inside:avoid}}
`;

/* ---------------------------------------------------------------- */
/* Resume highlights — facts read straight from the parsed resume.   */
/* Nothing here is invented: every value is derived from real fields */
/* and anything that can't be worked out is simply left out.         */
/* ---------------------------------------------------------------- */

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const PRESENT_RE = /^(present|current|currently|now|ongoing|till date|to date|today)$/i;

/** Parses "Jan 2024", "January 2024", "01/2024", "2024-01", "2024" → months since year 0 (null if unknown). */
export function parseMonth(raw: string, now = new Date()): number | null {
  const s = raw.trim().replace(/[’']/g, "");
  if (!s) return null;
  if (PRESENT_RE.test(s)) return now.getFullYear() * 12 + now.getMonth();
  let m = s.match(/^([a-z]{3,9})\.?\s*,?\s*(\d{4})$/i);
  if (m && MONTHS[m[1].slice(0, 4).toLowerCase()] !== undefined) return +m[2] * 12 + MONTHS[m[1].slice(0, 4).toLowerCase()];
  if (m && MONTHS[m[1].slice(0, 3).toLowerCase()] !== undefined) return +m[2] * 12 + MONTHS[m[1].slice(0, 3).toLowerCase()];
  m = s.match(/^(\d{1,2})[/.-](\d{4})$/);
  if (m && +m[1] >= 1 && +m[1] <= 12) return +m[2] * 12 + (+m[1] - 1);
  m = s.match(/^(\d{4})[/.-](\d{1,2})$/);
  if (m && +m[2] >= 1 && +m[2] <= 12) return +m[1] * 12 + (+m[2] - 1);
  m = s.match(/^(\d{4})$/);
  if (m) return +m[1] * 12;
  return null;
}

export function isPresent(raw: string): boolean {
  return PRESENT_RE.test(raw.trim());
}

export interface Highlights {
  /** The role marked "Present" (or open-ended) — the person's current job. */
  now?: { role: string; company: string; since: string };
  /** Most recent finished role, when nothing is current. */
  latest?: { role: string; company: string; until: string };
  /** Whole years of full-time (non-internship) experience, only when ≥ 1. */
  years?: number;
  internships: number;
  jobs: number;
  projects: number;
  skills: number;
  topSkills: string[];
  /** Highest / first listed degree. */
  degree?: { title: string; school: string; year: string; grade: string; student: boolean };
  /** e.g. { value: "8.7", label: "CGPA" } parsed from the first education grade. */
  score?: { value: string; label: string };
  location: string;
}

export function highlights(p: Profile, now = new Date()): Highlights {
  const roles = p.experience.filter((e) => e.role || e.company);
  const current = roles.find((e) => isPresent(e.endDate) || (!e.endDate && e.startDate));
  const latest = !current ? roles[0] : undefined;

  // Full-time years: union of work (not internship) spans.
  const spans = roles
    .filter((e) => e.type === "work")
    .map((e) => [parseMonth(e.startDate, now), e.endDate ? parseMonth(e.endDate, now) : current === e ? parseMonth("present", now) : null] as const)
    .filter((x): x is readonly [number, number] => x[0] !== null && x[1] !== null && x[1] >= x[0])
    .sort((a, b) => a[0] - b[0]);
  let months = 0;
  let end = -Infinity;
  for (const [s, e] of spans) {
    if (s > end) { months += e - s + 1; end = e; }
    else if (e > end) { months += e - end; end = e; }
  }
  const years = Math.floor(months / 12);

  const edu = p.education.find((e) => e.degree || e.institution);
  let score: Highlights["score"];
  if (edu?.grade) {
    const g = edu.grade;
    const cg = g.match(/(c?gpa|sgpa|gpa)[^\d]*(\d+(?:\.\d+)?)(\s*\/\s*\d+(?:\.\d+)?)?/i);
    const pc = g.match(/(\d+(?:\.\d+)?)\s*%/);
    if (cg) score = { value: cg[2] + (cg[3] ? cg[3].replace(/\s+/g, "") : ""), label: cg[1].toUpperCase() };
    else if (pc) score = { value: pc[1] + "%", label: "Score" };
  }
  const eduEnd = edu ? parseMonth(edu.endDate, now) : null;
  const nowM = now.getFullYear() * 12 + now.getMonth();

  return {
    now: current ? { role: current.role, company: current.company, since: current.startDate } : undefined,
    latest: latest ? { role: latest.role, company: latest.company, until: latest.endDate } : undefined,
    years: years >= 1 ? years : undefined,
    internships: roles.filter((e) => e.type === "internship").length,
    jobs: roles.filter((e) => e.type === "work").length,
    projects: p.projects.filter((x) => x.name).length,
    skills: allSkills(p).length,
    topSkills: allSkills(p).slice(0, 6),
    degree: edu
      ? {
          title: edu.degree,
          school: edu.institution,
          year: (edu.endDate.match(/\d{4}/) ?? [""])[0],
          grade: edu.grade,
          student: eduEnd !== null && eduEnd > nowM,
        }
      : undefined,
    score,
    location: p.contact.location,
  };
}

/** "ML Engineer at Northwind" / "Previously Intern at Finlytics" — the one-line status under a hero. */
export function statusLine(h: Highlights): { lead: string; role: string; company: string } | null {
  if (h.now) return { lead: "Currently", role: h.now.role, company: h.now.company };
  if (h.latest) return { lead: "Previously", role: h.latest.role, company: h.latest.company };
  if (h.degree?.student && h.degree.school) return { lead: "Studying at", role: "", company: h.degree.school };
  return null;
}

/** Up to `max` headline numbers, most meaningful first (years > jobs/internships > projects > score > skills). */
export function keyFacts(p: Profile, v: Visibility, max = 4, h = highlights(p)): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = [];
  if (v.experience) {
    if (h.years) out.push({ value: `${h.years}+`, label: h.years === 1 ? "Year experience" : "Years experience" });
    else if (h.jobs) out.push({ value: String(h.jobs), label: h.jobs === 1 ? "Role" : "Roles" });
    if (h.internships) out.push({ value: String(h.internships), label: h.internships === 1 ? "Internship" : "Internships" });
  }
  if (v.projects && h.projects) out.push({ value: String(h.projects), label: h.projects === 1 ? "Project" : "Projects" });
  if (v.education && h.score) out.push({ value: h.score.value, label: h.score.label });
  if (v.skills && h.skills) out.push({ value: String(h.skills), label: "Skills" });
  return out.slice(0, max);
}
