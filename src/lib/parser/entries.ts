import type { PdfLine } from "../pdf/extract";
import type { Certification, Education, Experience, Project, SkillGroup } from "../types";
import {
  ANY_URL_RE,
  URL_TEST_RE,
  DEGREE_RE,
  GRADE_RE,
  INSTITUTION_RE,
  LOCATION_WORD_RE,
  ROLE_RE,
  findDates,
  isBullet,
  looksLikeLocation,
  normalizeUrl,
  splitList,
  splitParts,
  stripBullet,
  uniq,
} from "./patterns";

/** A raw resume entry: heading-ish lines followed by bullet points. */
export interface Block {
  header: PdfLine[];
  bullets: string[];
  links: string[];
}

const URL_ONLY_RE = /^(?:(?:link|github|repo|demo|live|live demo|url|website|code|source)\s*[:\-–]\s*)?(\S+\.\S+)$/i;

function minX(lines: PdfLine[]): number {
  return lines.length ? Math.min(...lines.map((l) => l.x)) : 0;
}

function isContinuation(line: PdfLine, sectionMinX: number, previous: string): boolean {
  const t = line.text.trim();
  if (line.bold) return false;
  if (/^[a-z(&,]/.test(t)) return true;
  if (line.x > sectionMinX + 6 && sectionMinX >= 0) return true;
  // Previous bullet ends mid-sentence (e.g. trailing comma or conjunction)
  return /(,|\band|\bor|\bwith|\bthe|\bof|\bto|\bfor|\bin|-)$/i.test(previous.trim());
}

function appendText(prev: string, next: string): string {
  if (prev.endsWith("-") && /^[a-z]/.test(next)) return prev.slice(0, -1) + next;
  return `${prev} ${next}`.replace(/\s+/g, " ").trim();
}

/**
 * Groups section lines into entries. `isNewEntry` lets each section decide when a
 * non-bullet line starts a fresh entry (e.g. a second date range in experience).
 */
export function groupBlocks(lines: PdfLine[], isNewEntry: (line: PdfLine, block: Block) => boolean): Block[] {
  const blocks: Block[] = [];
  const sx = minX(lines);
  let cur: Block | null = null;
  let inBullets = false;
  let pendingBullet = false;

  for (const line of lines) {
    const text = line.text.trim();
    if (!text) continue;

    const urlOnly = text.match(URL_ONLY_RE);
    if (cur && urlOnly && URL_TEST_RE.test(urlOnly[1]) && !/\s/.test(urlOnly[1])) {
      cur.links.push(...(line.links.length ? line.links : [normalizeUrl(urlOnly[1])]));
      continue;
    }

    if (isBullet(text) || pendingBullet) {
      const content = pendingBullet ? text : stripBullet(text);
      pendingBullet = false;
      if (!content) {
        pendingBullet = true;
        continue;
      }
      if (!cur) {
        cur = { header: [], bullets: [], links: [] };
        blocks.push(cur);
      }
      cur.bullets.push(content);
      cur.links.push(...line.links);
      inBullets = true;
      continue;
    }

    if (cur && inBullets && cur.bullets.length && isContinuation(line, sx, cur.bullets[cur.bullets.length - 1])) {
      cur.bullets[cur.bullets.length - 1] = appendText(cur.bullets[cur.bullets.length - 1], text);
      cur.links.push(...line.links);
      continue;
    }

    if (!cur || inBullets || isNewEntry(line, cur)) {
      cur = { header: [], bullets: [], links: [] };
      blocks.push(cur);
      inBullets = false;
    }
    cur.header.push(line);
    cur.links.push(...line.links);
  }

  // Paragraph-style resumes: long sentence lines inside the header are really description.
  for (const b of blocks) {
    const idx = b.header.findIndex((l, i) => i > 0 && (l.text.length > 95 || /[.!]$/.test(l.text.trim())));
    if (idx > 0) {
      const desc = b.header.splice(idx).map((l) => l.text.trim());
      const merged: string[] = [];
      for (const d of desc) {
        if (merged.length && !/[.!?]$/.test(merged[merged.length - 1])) merged[merged.length - 1] = appendText(merged[merged.length - 1], d);
        else merged.push(d);
      }
      b.bullets.unshift(...merged);
    }
  }
  return blocks;
}

function headerParts(block: Block): string[] {
  return block.header.flatMap((l) => l.segments.flatMap(splitParts));
}

function headerHasDate(block: Block): boolean {
  return block.header.some((l) => findDates(l.text));
}

/** Pull the first date range out of a list of parts, returning the remaining parts. */
function takeDates(parts: string[]): { start: string; end: string; rest: string[] } {
  let start = "";
  let end = "";
  const rest: string[] = [];
  for (const p of parts) {
    if (!end) {
      const d = findDates(p);
      if (d) {
        start = d.start;
        end = d.end;
        const left = p.replace(d.raw, "").replace(/[()[\]]/g, "").replace(/^[\s,|–—-]+|[\s,|–—-]+$/g, "").trim();
        if (left) rest.push(left);
        continue;
      }
    }
    rest.push(p);
  }
  return { start, end, rest };
}

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export function parseExperience(lines: PdfLine[]): Experience[] {
  const blocks = groupBlocks(lines, (line, block) => {
    if (block.header.length >= 4) return true;
    if (findDates(line.text) && headerHasDate(block)) return true;
    // A bold line after a non-bold line typically starts a new role
    return line.bold && block.header.length >= 2 && block.header.some((l) => !l.bold);
  });

  const out: Experience[] = [];
  for (const b of blocks) {
    const { start, end, rest } = takeDates(headerParts(b));
    let parts = rest.flatMap((p) => {
      const at = p.match(/^(.+?)\s+(?:at|@)\s+(.+)$/i);
      return at && ROLE_RE.test(at[1]) ? [at[1], at[2]] : [p];
    });
    let location = "";
    parts = parts.filter((p) => {
      if (!location && looksLikeLocation(p)) {
        location = p;
        return false;
      }
      return true;
    });
    let role = parts.find((p) => ROLE_RE.test(p) && !INSTITUTION_RE.test(p)) ?? "";
    let company = parts.find((p) => p !== role) ?? "";
    if (!role && parts.length) {
      role = parts[0];
      company = parts[1] ?? "";
    }
    // "Software Engineer Intern, Acme" → role + company
    if (!company && role.includes(", ")) {
      const idx = role.indexOf(", ");
      const tail = role.slice(idx + 2);
      if (!ROLE_RE.test(tail)) {
        company = tail;
        role = role.slice(0, idx);
      }
    }
    // Only a role and a "Company, City" part was found → split it
    if (!company && location.includes(", ") && !LOCATION_WORD_RE.test(location)) {
      const idx = location.lastIndexOf(", ");
      company = location.slice(0, idx);
      location = location.slice(idx + 2);
    }
    // "Northwind Retail Analytics, Pune" → company + location
    if (!location && company.includes(", ")) {
      const idx = company.lastIndexOf(", ");
      const tail = company.slice(idx + 2);
      if (/^[\p{Lu}][\p{L}\s.()-]{1,30}$/u.test(tail) && !/^(inc|llc|ltd|pvt|limited|corp|co|gmbh)\.?$/i.test(tail)) {
        location = tail;
        company = company.slice(0, idx);
      }
    }
    if (!role && !company && !b.bullets.length) continue;
    if (!role && !company && out.length) {
      out[out.length - 1].bullets.push(...b.bullets);
      continue;
    }
    out.push({
      role: role.replace(/[,|]+$/, "").trim(),
      company: company.replace(/[,|]+$/, "").trim(),
      location,
      startDate: start,
      endDate: end,
      type: /\bintern(ship)?\b/i.test(role) ? "internship" : "work",
      bullets: b.bullets,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Education                                                           */
/* ------------------------------------------------------------------ */

export function parseEducation(lines: PdfLine[]): Education[] {
  const blocks = groupBlocks(lines, (line, block) => {
    const t = line.text;
    const has = (re: RegExp) => block.header.some((l) => re.test(l.text));
    if (INSTITUTION_RE.test(t) && has(INSTITUTION_RE) && !DEGREE_RE.test(t)) return true;
    if (DEGREE_RE.test(t) && has(DEGREE_RE) && !INSTITUTION_RE.test(t)) return true;
    return Boolean(findDates(t) && headerHasDate(block) && block.header.length >= 2);
  });

  const out: Education[] = [];
  for (const b of blocks) {
    const allText = b.header.map((l) => l.text).join(" | ");
    const gradeMatch = allText.match(GRADE_RE);
    const grade = gradeMatch ? gradeMatch[0].replace(/\s*[:\-–]\s*/, " ").replace(/\s+/g, " ").trim() : "";
    const { start, end, rest } = takeDates(headerParts(b));
    let parts = rest
      .map((p) => (gradeMatch ? p.replace(gradeMatch[0], "") : p).replace(/[,|]\s*$/, "").replace(/^\s*[,|]/, "").trim())
      .filter((p) => p && !/^(cgpa|gpa|percentage|grade)$/i.test(p));
    let location = "";
    parts = parts.filter((p) => {
      if (!location && looksLikeLocation(p) && !INSTITUTION_RE.test(p)) {
        location = p;
        return false;
      }
      return true;
    });
    let institution = parts.find((p) => INSTITUTION_RE.test(p) && !DEGREE_RE.test(p)) ?? parts.find((p) => INSTITUTION_RE.test(p)) ?? "";
    let degree = parts.find((p) => p !== institution && DEGREE_RE.test(p)) ?? "";
    const remaining = parts.filter((p) => p !== institution && p !== degree);
    if (!institution && remaining.length) institution = remaining.shift()!;
    if (!degree && remaining.length) degree = remaining.shift()!;
    // Institution line often carries the city: "Delhi Public School, Jaipur"
    if (!location && institution.includes(", ")) {
      const tail = institution.slice(institution.lastIndexOf(", ") + 2);
      if (/^[\p{Lu}][\p{L}\s.-]{1,24}$/u.test(tail) && !INSTITUTION_RE.test(tail)) {
        location = tail;
        institution = institution.slice(0, institution.lastIndexOf(", "));
      }
    }
    if (!institution && !degree) continue;
    out.push({
      institution,
      degree: degree.replace(/[,|]+$/, "").trim(),
      location,
      startDate: start,
      endDate: end,
      grade,
      details: [...remaining.filter((r) => r.length > 2 && r !== location), ...b.bullets],
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const TECH_PREFIX_RE = /^(?:tech(?:nolog(?:y|ies))?(?:\s*stack)?(?:\s*used)?|stack|built (?:with|using)|tools(?:\s*used)?|skills used|environment)\s*[:\-–]\s*/i;


function looksLikeTechList(s: string): boolean {
  const items = s.split(/\s*,\s*/);
  return items.length >= 2 && items.every((i) => i.split(/\s+/).length <= 3 && i.length <= 24) && !/[.!?]$/.test(s);
}

export function parseProjects(lines: PdfLine[]): Project[] {
  const blocks = groupBlocks(lines, (line, block) => {
    if (TECH_PREFIX_RE.test(line.text)) return false;
    if (block.header.length >= 3) return true;
    return line.bold && block.header.length >= 1 && block.header.some((l) => !l.bold && !TECH_PREFIX_RE.test(l.text));
  });

  const out: Project[] = [];
  for (const b of blocks) {
    let tech: string[] = [];
    const headerLines: string[] = [];
    for (const l of b.header) {
      if (TECH_PREFIX_RE.test(l.text)) tech.push(...splitList(l.text.replace(TECH_PREFIX_RE, "")));
      else headerLines.push(...l.segments);
    }
    const bullets: string[] = [];
    for (const bl of b.bullets) {
      if (TECH_PREFIX_RE.test(bl)) tech.push(...splitList(bl.replace(TECH_PREFIX_RE, "")));
      else bullets.push(bl);
    }

    const { start, end, rest } = takeDates(headerLines.flatMap(splitParts));
    const links = [...b.links];
    const descParts: string[] = [];
    let name = "";
    for (const raw of rest) {
      let p = raw.replace(/^project\s*[:\-–]\s*/i, "").trim();
      const paren = p.match(/^(.*?)\s*\(([^)]+,[^)]+)\)\s*$/);
      if (paren) {
        tech.push(...splitList(paren[2]));
        p = paren[1].trim();
      }
      const urls = p.match(ANY_URL_RE);
      if (urls && urls.join("").length >= p.replace(/\s/g, "").length - 2) {
        links.push(...urls.map(normalizeUrl));
        continue;
      }
      if (/^(github|live|demo|live demo|link|code|website|source|repo)$/i.test(p)) continue;
      if (!name) {
        name = p;
        continue;
      }
      if (looksLikeTechList(p)) tech.push(...splitList(p));
      else descParts.push(p);
    }
    if (!name && !bullets.length) continue;

    let description = descParts.join(" · ");
    let points = bullets;
    // No bullets but long description lines → keep as description paragraph
    if (!description && bullets.length === 1 && bullets[0].length > 140) {
      description = bullets[0];
      points = [];
    }
    if (!name && out.length) {
      out[out.length - 1].bullets.push(...points);
      continue;
    }
    out.push({
      name,
      description,
      bullets: points,
      tech: uniq(tech),
      link: links.find((l) => !/^mailto:/i.test(l)) ?? "",
      date: start ? `${start} – ${end}` : end,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export function parseSkills(lines: PdfLine[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const general: SkillGroup = { category: "", items: [] };
  let last: SkillGroup | null = null;
  let lastRaw = "";

  for (const line of lines) {
    const text = stripBullet(line.text);
    if (!text) continue;
    const cat = text.match(/^([^:]{2,42}):\s*(.+)$/);
    if (cat && !/https?$/i.test(cat[1])) {
      const g = { category: cat[1].trim(), items: splitList(cat[2]) };
      const existing = groups.find((x) => x.category.toLowerCase() === g.category.toLowerCase());
      if (existing) existing.items.push(...g.items);
      else groups.push(g);
      last = existing ?? g;
    } else if (last && /,$/.test(lastRaw.trim())) {
      last.items.push(...splitList(text));
    } else {
      general.items.push(...splitList(text));
      last = null;
    }
    lastRaw = text;
  }
  if (general.items.length) groups.push(general);
  return groups
    .map((g) => ({ ...g, items: uniq(g.items.filter((i) => i.split(/\s+/).length <= 6)) }))
    .filter((g) => g.items.length);
}

/* ------------------------------------------------------------------ */
/* Simple lists (achievements, extras)                                 */
/* ------------------------------------------------------------------ */

export function parseList(lines: PdfLine[]): string[] {
  const sx = minX(lines);
  const items: string[] = [];
  let pending = false;
  for (const line of lines) {
    const text = line.text.trim();
    if (!text) continue;
    if (isBullet(text) || pending) {
      const c: string = pending ? text : stripBullet(text);
      pending = !c;
      if (c) items.push(c);
      continue;
    }
    if (items.length && isContinuation(line, sx, items[items.length - 1])) {
      items[items.length - 1] = appendText(items[items.length - 1], text);
    } else {
      items.push(text);
    }
  }
  if (items.length === 1 && items[0].split(",").length >= 3 && !/[.!?]$/.test(items[0])) {
    return splitList(items[0]);
  }
  return items;
}

export function parseCertifications(lines: PdfLine[]): Certification[] {
  const linkByText = new Map<string, string>();
  for (const l of lines) if (l.links[0]) linkByText.set(stripBullet(l.text), l.links[0]);
  return parseList(lines).map((raw) => {
    let text = raw;
    let date = "";
    const d = findDates(text);
    if (d) {
      date = d.start ? `${d.start} – ${d.end}` : d.end;
      text = text.replace(d.raw, "").replace(/\(\s*\)|\[\s*\]/g, "").replace(/[\s,|–—-]+$/, "").trim();
    }
    const parts = text.split(/\s+[–—|]\s+|\s+-\s+|\s+by\s+/i).map((s) => s.trim()).filter(Boolean);
    const title = parts[0] ?? text;
    const issuer = parts.slice(1).join(" · ");
    const link = [...linkByText.entries()].find(([k]) => k.startsWith(raw.slice(0, 20)))?.[1] ?? "";
    return { title, issuer, date, link };
  });
}
