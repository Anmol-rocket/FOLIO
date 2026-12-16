import type { PdfLine } from "../pdf/extract";
import { collapseLetterSpacing, titleCase } from "./patterns";

export type CanonicalSection =
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "certifications"
  | "achievements"
  | "contact"
  | "extra";

/** Heading synonyms → canonical section. Matched against a normalised heading. */
const SYNONYMS: Array<[CanonicalSection, string[]]> = [
  [
    "summary",
    ["summary", "professional summary", "profile", "professional profile", "about", "about me", "objective",
      "career objective", "career summary", "overview", "personal statement", "introduction", "who i am", "bio"],
  ],
  [
    "education",
    ["education", "academic background", "academics", "academic qualifications", "educational qualifications",
      "qualifications", "academic details", "education and training", "academic profile", "scholastic achievements"],
  ],
  [
    "experience",
    ["experience", "work experience", "professional experience", "employment", "employment history", "work history",
      "internships", "internship", "internship experience", "industry experience", "relevant experience",
      "career history", "professional background", "work", "experience and internships", "internships and experience",
      "technical experience", "research experience"],
  ],
  [
    "projects",
    ["projects", "personal projects", "academic projects", "key projects", "technical projects", "selected projects",
      "project", "major projects", "side projects", "notable projects", "project experience", "featured projects",
      "open source", "open source contributions"],
  ],
  [
    "skills",
    ["skills", "technical skills", "core skills", "key skills", "skills and tools", "tools and technologies",
      "technologies", "tech stack", "core competencies", "competencies", "expertise", "areas of expertise",
      "skill set", "skillset", "technical proficiency", "technical expertise", "programming skills",
      "skills and interests", "skills and abilities", "soft skills", "tools"],
  ],
  [
    "certifications",
    ["certifications", "certification", "certificates", "licenses and certifications", "licenses",
      "courses and certifications", "certifications and courses", "training and certifications", "credentials",
      "online courses", "courses", "trainings"],
  ],
  [
    "achievements",
    ["achievements", "awards", "honors", "honours", "awards and achievements", "achievements and awards",
      "honors and awards", "awards and honors", "accomplishments", "key achievements", "recognition",
      "competitive programming", "scholarships", "awards and recognition"],
  ],
  ["contact", ["contact", "contact me", "contact information", "contact details", "personal details", "personal information", "get in touch", "links", "socials"]],
  [
    "extra",
    ["positions of responsibility", "leadership", "leadership experience", "extracurricular activities",
      "extra curricular activities", "extracurriculars", "activities", "volunteering", "volunteer experience",
      "volunteer work", "community involvement", "publications", "research", "research papers", "languages",
      "languages known", "interests", "hobbies", "hobbies and interests", "interests and hobbies",
      "relevant coursework", "coursework", "key courses", "references", "declaration", "patents",
      "conferences", "talks", "workshops", "clubs and societies", "co-curricular activities",
      "responsibilities", "community"],
  ],
];

const LOOKUP = new Map<string, CanonicalSection>();
for (const [key, list] of SYNONYMS) for (const s of list) LOOKUP.set(s, key);

export function normaliseHeading(text: string): string {
  return collapseLetterSpacing(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface HeadingMatch {
  section: CanonicalSection;
  title: string;
}

/**
 * Decide whether a line is a section heading.
 * Exact synonym matches always win; fuzzy matches (e.g. "Technical Skills & Tools")
 * additionally require heading-like styling (caps, bold, larger font, or a trailing colon).
 */
export function matchHeading(line: PdfLine, bodySize: number): HeadingMatch | null {
  const raw = line.text.trim();
  if (!raw || raw.length > 48) return null;
  if (/[.,;]$/.test(raw) || /@|https?:/.test(raw)) return null;
  const words = normaliseHeading(raw).split(" ").filter(Boolean);
  if (!words.length || words.length > 6) return null;
  const norm = words.join(" ");
  const title = prettyTitle(raw);

  const exact = LOOKUP.get(norm);
  if (exact) return { section: exact, title };

  const styled =
    raw === raw.toUpperCase() || line.bold || line.fontSize >= bodySize * 1.12 || raw.endsWith(":");
  if (!styled || words.length > 5) return null;

  // Try progressively shorter prefixes/suffixes: "work experience & internships" → "work experience".
  for (let len = words.length - 1; len >= 1; len--) {
    for (let start = 0; start + len <= words.length; start++) {
      const k = words.slice(start, start + len).join(" ");
      const hit = LOOKUP.get(k);
      if (hit && (len >= 2 || ["experience", "projects", "skills", "education", "certifications", "achievements", "awards", "summary", "profile"].includes(k))) {
        return { section: hit, title };
      }
    }
  }
  return null;
}

/** Signature used to recognise unknown headings that share known-heading styling. */
export function styleSignature(line: PdfLine): string {
  const caps = line.text === line.text.toUpperCase() && /[A-Z]/.test(line.text);
  return `${Math.round(line.fontSize)}|${line.bold ? "b" : "n"}|${caps ? "C" : "m"}`;
}

export function prettyTitle(raw: string): string {
  const t = collapseLetterSpacing(raw).replace(/[:\s]+$/, "").trim();
  return t === t.toUpperCase() ? titleCase(t) : t;
}
