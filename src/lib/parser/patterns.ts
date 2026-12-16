/**
 * Regular expressions and small text helpers shared by the resume parser.
 * Kept in one place so the heuristics are easy to audit and unit test.
 */
import type { LinkKind } from "../types";

export const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
export const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{3,5}[\s.-]?\d{3,5}(?:[\s.-]?\d{2,4})?/;

const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Spring|Summer|Fall|Autumn|Winter)";
const DATE = `(?:${MONTH}\\.?,?\\s*'?\\d{2,4}|\\d{1,2}[/.-](?:19|20)?\\d{2}|(?:19|20)\\d{2})`;
const END = `(?:${DATE}|Present|Current(?:ly)?|Now|Ongoing|Today|Till\\s+date|To\\s+date|Expected\\s+${DATE})`;

export const DATE_RANGE_RE = new RegExp(`(${DATE})\\s*(?:-|–|—|~|to|till|until)\\s*(${END})`, "i");
export const SINGLE_DATE_RE = new RegExp(`(?:Expected\\s+|Graduat(?:ed|ing|ion)\\s*:?\\s*|Since\\s+)?(${DATE})(?![\\d,])`, "i");

export const BULLET_RE = /^\s*(?:[•‣⁃∙▪▫■□▸▹►◆◇○●◦★☆✓✔❖➢➤→⦿⮚▶*·>]|[-–—](?=\s)|o(?=\s+[A-Z]))\s*/;

export const ROLE_RE =
  /\b(engineer|developer|intern(ship)?|analyst|manager|lead|designer|scientist|consultant|associate|researcher|research assistant|assistant|architect|specialist|officer|coordinator|administrator|programmer|founder|co-?founder|head|director|president|vice president|vp|member|volunteer|fellow|trainee|apprentice|executive|representative|strategist|teaching assistant|tutor|mentor|contributor|freelancer?|sde|swe|cto|ceo|owner|technician|writer|editor|marketer|product)\b/i;

export const DEGREE_RE =
  /\b(B\.?\s?Tech|B\.?\s?E\b\.?|B\.?\s?Sc|B\.?\s?S\b\.?|M\.?\s?Tech|M\.?\s?Sc|M\.?\s?S\b\.?|M\.?\s?E\b\.?|MBA|BBA|BCA|MCA|B\.?\s?Com|M\.?\s?Com|B\.?\s?Des|M\.?\s?Des|B\.?\s?Arch|Ph\.?\s?D|Bachelor'?s?|Master'?s?|Diploma|Doctorate|Associate(?:'s)? degree|High School|Higher Secondary|Senior Secondary|Secondary School|Class\s*(?:X|XII|10|12)(?:th)?|HSC|SSC|Intermediate|Matriculation|10th|12th|AISSCE|AISSE|ICSE|ISC|CBSE|Integrated|Dual Degree|Minor in|Major in)\b/i;

export const INSTITUTION_RE =
  /\b(University|Universit[éy]|Institute|Institution|College|School|Academy|IIT|IIIT|NIT|BITS|IIM|IISc|Vidyalaya|Vidyapeeth|Polytechnic|Conservatory|Campus|Kendriya)\b/i;

export const GRADE_RE =
  /\b(?:CGPA|GPA|CPI|SGPA|Percentage|Aggregate|Grade|Score|Marks)\b\s*[:\-–]?\s*([\d.]+\s*(?:\/\s*[\d.]+)?\s*%?)|\b(\d{2}(?:\.\d{1,2})?\s*%)/i;

export const LOCATION_WORD_RE = /\b(remote|hybrid|on-?site|work from home|wfh)\b/i;

const KNOWN_PLATFORMS: Array<{ re: RegExp; kind: LinkKind; label: string }> = [
  { re: /linkedin\.com/i, kind: "linkedin", label: "LinkedIn" },
  { re: /github\.com|github\.io/i, kind: "github", label: "GitHub" },
  { re: /(?:twitter|x)\.com/i, kind: "twitter", label: "X / Twitter" },
  { re: /leetcode\.com/i, kind: "leetcode", label: "LeetCode" },
  { re: /codeforces\.com/i, kind: "codeforces", label: "Codeforces" },
  { re: /codechef\.com/i, kind: "other", label: "CodeChef" },
  { re: /hackerrank\.com/i, kind: "other", label: "HackerRank" },
  { re: /kaggle\.com/i, kind: "kaggle", label: "Kaggle" },
  { re: /medium\.com/i, kind: "medium", label: "Medium" },
  { re: /behance\.net/i, kind: "behance", label: "Behance" },
  { re: /dribbble\.com/i, kind: "dribbble", label: "Dribbble" },
  { re: /stackoverflow\.com/i, kind: "stackoverflow", label: "Stack Overflow" },
  { re: /gitlab\.com/i, kind: "other", label: "GitLab" },
];

/** URLs written in plain text that point at a well-known platform. */
export const PLATFORM_URL_RE =
  /\b(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com|[a-z0-9-]+\.github\.io|twitter\.com|x\.com|leetcode\.com|codeforces\.com|codechef\.com|hackerrank\.com|kaggle\.com|medium\.com|behance\.net|dribbble\.com|stackoverflow\.com|gitlab\.com)(?:\/[^\s|,;()<>]*)?/gi;

/** Any explicit URL, or a bare personal domain (used only in header/contact areas). */
export const ANY_URL_RE =
  /\b(?:https?:\/\/[^\s|,;()<>]+|www\.[^\s|,;()<>]+|[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:dev|io|me|tech|com|in|app|site|xyz|net|org|co|ai|page|vercel\.app|netlify\.app)(?![a-z0-9-])(?:\/[^\s|,;()<>]*)?)/gi;

export function classifyUrl(url: string): { kind: LinkKind; label: string } {
  for (const p of KNOWN_PLATFORMS) if (p.re.test(url)) return { kind: p.kind, label: p.label };
  return { kind: "portfolio", label: prettyHost(url) };
}

export function normalizeUrl(raw: string): string {
  let u = raw.trim().replace(/[.,;:)\]]+$/, "");
  if (/^mailto:|^tel:/i.test(u)) return u;
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    const parsed = new URL(u);
    parsed.hash = "";
    let s = parsed.toString();
    if (s.endsWith("/") && parsed.pathname === "/") s = s.slice(0, -1);
    return s;
  } catch {
    return u;
  }
}

export function urlKey(url: string): string {
  return url
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

export function prettyHost(url: string): string {
  return url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

/** github.com/user/repo → a project link, not a profile link */
export function isRepoUrl(url: string): boolean {
  const m = urlKey(url).match(/^github\.com\/([^/]+)\/([^/]+)/);
  return Boolean(m);
}

export function isBullet(text: string): boolean {
  return BULLET_RE.test(text);
}

export function stripBullet(text: string): string {
  return text.replace(BULLET_RE, "").trim();
}

export function looksLikeName(text: string): boolean {
  const t = text.trim();
  if (t.length < 3 || t.length > 48) return false;
  if (/[@\d|/\\:]/.test(t)) return false;
  const words = t.split(/\s+/);
  if (words.length < 1 || words.length > 5) return false;
  return words.every((w) => /^[\p{L}][\p{L}.'’-]*$/u.test(w));
}

export function titleCase(s: string): string {
  const small = new Set(["and", "of", "the", "in", "for", "to", "a", "an", "on", "at", "&"]);
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

/** Collapse "E X P E R I E N C E" style letter-spaced headings. */
export function collapseLetterSpacing(s: string): string {
  if (/^(?:\S\s){3,}\S$/.test(s.trim())) return s.replace(/\s/g, "");
  return s.replace(/\b(?:\w ){3,}\w\b/g, (m) => m.replace(/ /g, ""));
}

export function cleanDate(s: string): string {
  return s
    .replace(/\s+/g, " ")
    .replace(/^(expected|graduat\w*|since)\s*:?\s*/i, (m) => (/expected/i.test(m) ? "Expected " : ""))
    .replace(/\bcurrently\b/i, "Present")
    .replace(/\b(current|now|ongoing|today|till date|to date)\b/i, "Present")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export interface DateMatch {
  start: string;
  end: string;
  raw: string;
}

export function findDates(text: string): DateMatch | null {
  const r = text.match(DATE_RANGE_RE);
  if (r) return { start: cleanDate(r[1]), end: cleanDate(r[2]), raw: r[0] };
  const s = text.match(SINGLE_DATE_RE);
  if (s) return { start: "", end: cleanDate(s[0]), raw: s[0] };
  return null;
}

const DATE_RANGE_GLOBAL = new RegExp(DATE_RANGE_RE.source, "gi");

/** Split a header line into parts on common visual separators (date ranges are kept intact). */
export function splitParts(text: string): string[] {
  const protectedText = text.replace(DATE_RANGE_GLOBAL, (m) => m.replace(/\s*(?:-|–|—|~)\s*/, "\u2192"));
  return protectedText
    .split(/\s+[|•·∙◦▪]\s+|\s*\|\s*|\s+[–—]\s+|\s+-\s+|\s{2,}/)
    .map((p) => p.trim().replace(/^[,;:–—-]\s*|\s*[,;:–—-]$/g, ""))
    .map((p) => p.replace(/\u2192/g, " – "))
    .filter(Boolean);
}

/** Split a comma/pipe separated list without breaking parentheses: "AWS (EC2, S3)". */
export function splitList(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "(" || ch === "[") depth++;
    if ((ch === ")" || ch === "]") && depth > 0) depth--;
    const sep = depth === 0 && (/[,|•·;]/.test(ch) || (ch === " " && s[i + 1] === " "));
    if (sep) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out
    .map((x) => x.replace(/^\s*(and|&)\s+/i, "").replace(/[.]\s*$/, "").trim())
    .filter((x) => x.length > 0 && x.length <= 48);
}

export function looksLikeLocation(s: string): boolean {
  const t = s.trim();
  if (LOCATION_WORD_RE.test(t) && t.split(/\s+/).length <= 5) return true;
  if (/\d/.test(t) || t.length > 48) return false;
  if (ROLE_RE.test(t) || INSTITUTION_RE.test(t) || DEGREE_RE.test(t)) return false;
  return /^[\p{Lu}][\p{L}.'\s-]+,\s*[\p{Lu}][\p{L}.'\s()-]+$/u.test(t) && t.split(/\s+/).length <= 6;
}

export function uniq<T>(arr: T[], key: (t: T) => string = (t) => String(t).toLowerCase()): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const a of arr) {
    const k = key(a);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(a);
  }
  return out;
}

/** Non-global copy for `.test()` (global regexes keep state between calls). */
export const URL_TEST_RE = new RegExp(ANY_URL_RE.source, "i");
