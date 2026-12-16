import type { PdfExtraction, PdfLine } from "../pdf/extract";
import { emptyProfile, type Profile, type ProfileLink, type SectionKey } from "../types";
import { parseCertifications, parseEducation, parseExperience, parseList, parseProjects, parseSkills } from "./entries";
import {
  ANY_URL_RE,
  EMAIL_RE,
  PHONE_RE,
  PLATFORM_URL_RE,
  classifyUrl,
  isRepoUrl,
  looksLikeLocation,
  looksLikeName,
  normalizeUrl,
  splitParts,
  stripBullet,
  titleCase,
  uniq,
  urlKey,
} from "./patterns";
import { matchHeading, prettyTitle, styleSignature, type CanonicalSection } from "./sections";

export interface RuleParseResult {
  profile: Profile;
  detected: Record<SectionKey | "name" | "headline", boolean>;
  warnings: string[];
  sectionCount: number;
  /** Canonical section kinds that had a recognised heading AND content. */
  headings: CanonicalSection[];
}

interface Section {
  kind: CanonicalSection | "header" | "orphan";
  title: string;
  lines: PdfLine[];
}

/** Font size used by most characters — the "body" size. */
function bodyFontSize(lines: PdfLine[]): number {
  const weights = new Map<number, number>();
  for (const l of lines) {
    const k = Math.round(l.fontSize * 2) / 2;
    weights.set(k, (weights.get(k) ?? 0) + l.text.length);
  }
  let best = 10;
  let max = -1;
  for (const [k, w] of weights) if (w > max) [best, max] = [k, w];
  return best;
}

/** Split the line stream into sections using detected headings. */
export function segmentSections(lines: PdfLine[]): Section[] {
  const body = bodyFontSize(lines);
  const matches = lines.map((l) => matchHeading(l, body));
  const knownStyles = new Set(
    lines.filter((_, i) => matches[i]).map(styleSignature).filter((s) => s.endsWith("C") || Number(s.split("|")[0]) > body * 1.1),
  );

  const sections: Section[] = [{ kind: "header", title: "", lines: [] }];
  let prevColumn = lines[0]?.column ?? 0;
  let prevPage = lines[0]?.page ?? 1;
  let seenKnown = false;

  lines.forEach((line, i) => {
    // New column on the same page: don't let sidebar text leak into the previous section.
    if (line.column !== prevColumn && line.page === prevPage && line.column > 0) {
      sections.push({ kind: "orphan", title: "", lines: [] });
    }
    prevColumn = line.column;
    prevPage = line.page;

    const m = matches[i];
    if (m) {
      seenKnown = true;
      sections.push({ kind: m.section, title: m.title, lines: [] });
      return;
    }
    const t = line.text.trim();
    const unknownHeading =
      seenKnown &&
      knownStyles.has(styleSignature(line)) &&
      t.length >= 4 &&
      t.length <= 40 &&
      !/\d|@|[,.;:]$/.test(t) &&
      t.split(/\s+/).length <= 5 &&
      line.segments.length === 1;
    if (unknownHeading) {
      sections.push({ kind: "extra", title: prettyTitle(t), lines: [] });
      return;
    }
    sections[sections.length - 1].lines.push(line);
  });
  return sections;
}

function isContactish(text: string): boolean {
  return EMAIL_RE.test(text) || /https?:|www\.|linkedin|github/i.test(text) || (PHONE_RE.test(text) && digitCount(text) >= 9);
}

function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

function findPhone(texts: string[]): string {
  for (const t of texts) {
    // Ignore date ranges and years
    const candidates = t.match(new RegExp(PHONE_RE.source, "g")) ?? [];
    for (const c of candidates) {
      const d = digitCount(c);
      if (d >= 10 && d <= 15 && !/^(19|20)\d{2}\s*[-–]\s*(19|20)\d{2}$/.test(c.trim())) return c.trim();
    }
  }
  return "";
}

export function parseFromLines(extraction: Pick<PdfExtraction, "lines" | "links">): RuleParseResult {
  const lines = extraction.lines.filter((l) => l.text.trim());
  const profile = emptyProfile();
  const warnings: string[] = [];
  const sections = segmentSections(lines);
  const header = sections[0].lines;
  const contactLines = [
    ...header,
    ...sections.filter((s) => s.kind === "contact" || s.kind === "orphan").flatMap((s) => s.lines),
  ];

  /* ---------------- Name ---------------- */
  const body = bodyFontSize(lines);
  const firstPage = lines.filter((l) => l.page === 1);
  const biggest = [...firstPage]
    .filter((l) => l.fontSize >= body * 1.3)
    .sort((a, b) => b.fontSize - a.fontSize)
    .find((l) => looksLikeName(l.segments[0] ?? ""));
  let nameLine: PdfLine | undefined = biggest;
  if (!nameLine) nameLine = header.slice(0, 4).find((l) => looksLikeName(splitParts(l.text)[0] ?? ""));
  if (nameLine) {
    const n = splitParts(nameLine.text)[0] ?? "";
    profile.name = n === n.toUpperCase() ? titleCase(n) : n;
  }

  /* ---------------- Headline + header summary ---------------- */
  const headerRest = header.filter((l) => l !== nameLine);
  if (nameLine) {
    const nameParts = splitParts(nameLine.text);
    if (nameParts.length > 1 && !isContactish(nameParts[1])) profile.headline = nameParts.slice(1).join(" | ");
  }
  const headerParagraph: string[] = [];
  for (const l of headerRest) {
    const t = stripBullet(l.text);
    if (isContactish(t)) continue;
    if (t.length > 90) {
      headerParagraph.push(t);
      continue;
    }
    const parts = splitParts(t);
    if (parts.every((p) => looksLikeLocation(p) || isContactish(p))) continue;
    if (!profile.headline && t !== profile.name) {
      profile.headline = parts.filter((p) => !looksLikeLocation(p) && !isContactish(p)).join(" | ");
    }
  }

  /* ---------------- Contact ---------------- */
  const allTexts = [...contactLines, ...lines].map((l) => l.text);
  profile.contact.email =
    allTexts.map((t) => t.match(EMAIL_RE)?.[0]).find(Boolean) ??
    extraction.links.find((u) => /^mailto:/i.test(u))?.replace(/^mailto:/i, "").split("?")[0] ??
    "";
  profile.contact.phone =
    findPhone(contactLines.map((l) => l.text)) ||
    extraction.links.find((u) => /^tel:/i.test(u))?.replace(/^tel:/i, "") ||
    "";
  for (const l of contactLines) {
    const loc = l.segments.flatMap(splitParts).map(stripBullet).find((p) => looksLikeLocation(p) && p !== profile.headline);
    if (loc) {
      profile.contact.location = loc;
      break;
    }
  }

  /* ---------------- Links ---------------- */
  const projectLines = new Set(sections.filter((s) => s.kind === "projects").flatMap((s) => s.lines));
  const rawUrls: string[] = [];
  for (const l of contactLines) {
    rawUrls.push(...l.links);
    const withoutEmails = l.text.replace(new RegExp(EMAIL_RE.source, "g"), " ");
    rawUrls.push(...(withoutEmails.match(ANY_URL_RE) ?? []));
  }
  for (const l of lines) {
    if (projectLines.has(l)) continue;
    rawUrls.push(...(l.text.match(PLATFORM_URL_RE) ?? []));
    rawUrls.push(...l.links.filter((u) => classifyUrl(u).kind !== "portfolio"));
  }
  const links: ProfileLink[] = [];
  const seen = new Set<string>();
  for (const raw of rawUrls) {
    if (/^(mailto|tel):/i.test(raw)) continue;
    const url = normalizeUrl(raw);
    const key = urlKey(url);
    if (seen.has(key) || isRepoUrl(url)) continue;
    if (profile.contact.email && key === profile.contact.email.split("@")[1]?.toLowerCase()) continue;
    // drop bare platform roots like "github.com"
    if (/^(linkedin|github|leetcode|twitter|x)\.com$/.test(key)) continue;
    seen.add(key);
    links.push({ url, ...classifyUrl(url) });
  }
  const order = ["linkedin", "github", "portfolio"];
  profile.links = uniq(links, (l) => (l.kind === "other" || l.kind === "portfolio" ? urlKey(l.url) : l.kind)).sort(
    (a, b) => (order.indexOf(a.kind) + 1 || 9) - (order.indexOf(b.kind) + 1 || 9),
  );

  /* ---------------- Sections ---------------- */
  let sectionCount = 0;
  const headings: CanonicalSection[] = [];
  const aboutParts: string[] = [];
  for (const s of sections) {
    if (s.kind === "header" || s.kind === "orphan" || s.kind === "contact") continue;
    if (!s.lines.length) continue;
    sectionCount++;
    headings.push(s.kind);
    switch (s.kind) {
      case "summary":
        aboutParts.push(joinParagraph(s.lines));
        break;
      case "experience":
        profile.experience.push(...parseExperience(s.lines));
        break;
      case "education":
        profile.education.push(...parseEducation(s.lines));
        break;
      case "projects":
        profile.projects.push(...parseProjects(s.lines));
        break;
      case "skills":
        for (const g of parseSkills(s.lines)) {
          const existing = profile.skills.find((x) => x.category.toLowerCase() === g.category.toLowerCase());
          if (existing) existing.items = uniq([...existing.items, ...g.items]);
          else profile.skills.push(g);
        }
        break;
      case "certifications":
        profile.certifications.push(...parseCertifications(s.lines));
        break;
      case "achievements":
        profile.achievements.push(...parseList(s.lines));
        break;
      case "extra": {
        if (/^(references|declaration)/i.test(s.title)) break;
        const items = parseList(s.lines);
        if (items.length) profile.extras.push({ title: s.title, items });
        break;
      }
    }
  }
  profile.about = aboutParts.filter(Boolean).join("\n\n") || headerParagraph.join(" ");

  // Headline fallback: most recent role actually stated in the resume (never invented).
  if (!profile.headline && profile.experience[0]?.role) profile.headline = profile.experience[0].role;

  /* ---------------- Diagnostics ---------------- */
  if (!profile.name) warnings.push("We couldn't confidently detect your name — add it in the editor.");
  if (!profile.contact.email) warnings.push("No email address was found in the resume.");
  if (sectionCount < 2) warnings.push("Only a few sections were recognised. Unusual layouts may need a quick review.");

  const detected: RuleParseResult["detected"] = {
    name: Boolean(profile.name),
    headline: Boolean(profile.headline),
    about: Boolean(profile.about),
    experience: profile.experience.length > 0,
    projects: profile.projects.length > 0,
    skills: profile.skills.length > 0,
    education: profile.education.length > 0,
    certifications: profile.certifications.length > 0,
    achievements: profile.achievements.length > 0,
    extras: profile.extras.length > 0,
    contact: Boolean(profile.contact.email || profile.contact.phone || profile.links.length),
  };

  return { profile, detected, warnings, sectionCount, headings };
}

function joinParagraph(lines: PdfLine[]): string {
  let out = "";
  for (const l of lines) {
    const t = stripBullet(l.text);
    if (!out) out = t;
    else if (out.endsWith("-") && /^[a-z]/.test(t)) out = out.slice(0, -1) + t;
    else out += " " + t;
  }
  return out.replace(/\s+/g, " ").trim();
}

/** Build pseudo-lines from plain text (used by tests and the LLM fallback path). */
export function linesFromText(text: string): PdfLine[] {
  return text
    .split(/\r?\n/)
    .map((t) => t.replace(/\t/g, "  ").trim())
    .filter(Boolean)
    .map((t, i) => ({
      text: t.replace(/\s{2,}/g, "  "),
      segments: t.split(/\s{2,}|\t/).map((s) => s.trim()).filter(Boolean),
      fontSize: 10,
      bold: false,
      page: 1,
      y: 1000 - i * 12,
      x: 0,
      column: 0,
      links: [],
    }));
}
