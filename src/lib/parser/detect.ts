import type { PdfLine } from "../pdf/extract";
import type { Profile } from "../types";
import { DATE_RANGE_RE } from "./patterns";
import type { CanonicalSection } from "./sections";

/**
 * Decides — strictly — whether a document is actually a resume/CV before we
 * build a portfolio from it. Positive evidence (contact details, standard
 * resume sections, dated entries, a name) must clearly outweigh negative
 * evidence (invoice, research-paper, cover-letter, book/report patterns,
 * dense essay prose).
 */
export interface ResumeAssessment {
  isResume: boolean;
  score: number;
  /** Human-readable explanation shown to the user when rejected. */
  reason: string;
  signals: {
    email: boolean;
    phone: boolean;
    profileLink: boolean;
    name: boolean;
    coreSections: CanonicalSection[];
    otherSections: number;
    dateRanges: number;
    words: number;
    wordsPerPage: number;
    negatives: string[];
  };
}

const CORE: CanonicalSection[] = ["experience", "education", "skills", "projects"];

const NEGATIVE_PATTERNS: Array<{ label: string; re: RegExp; min: number; headingOnly?: boolean }> = [
  {
    label: "an invoice or receipt",
    re: /\b(invoice(?:\s+(?:no|number|#|date))?|bill\s+to|ship\s+to|sub-?total|amount\s+due|balance\s+due|tax\s+invoice|gstin|hsn(?:\/sac)?|unit\s+price|qty|payment\s+terms|receipt\s+(?:no|number))\b/gi,
    min: 3,
  },
  {
    label: "a research paper",
    re: /\b(abstract|keywords?\s*:|introduction|related\s+work|methodology|literature\s+review|conclusions?|references|bibliography|et\s+al\.|doi\s*:|arxiv|proceedings\s+of|fig(?:ure)?\.\s*\d|table\s+\d)\b/gi,
    min: 5,
  },
  {
    label: "a cover letter",
    re: /(^|\n)\s*(dear\s+(?:sir|madam|hiring|recruit|mr|ms|mrs|dr|team|[A-Z][a-z]+)|to\s+whom\s+it\s+may\s+concern|yours\s+(?:sincerely|faithfully|truly)|sincerely,|kind\s+regards,|i\s+am\s+writing\s+to\s+(?:apply|express))/gi,
    min: 2,
  },
  {
    label: "a book, manual or report",
    re: /\b(table\s+of\s+contents|chapter\s+\d+|appendix\s+[a-z\d]|executive\s+summary|terms\s+and\s+conditions|privacy\s+policy|all\s+rights\s+reserved|isbn)\b/gi,
    min: 2,
  },
];

export function assessResume(
  lines: PdfLine[],
  pages: number,
  links: string[],
  profile: Profile,
  headings: CanonicalSection[],
): ResumeAssessment {
  const text = lines.map((l) => l.text).join("\n");
  const words = text.split(/\s+/).filter(Boolean).length;
  const wordsPerPage = words / Math.max(1, pages);

  const email = Boolean(profile.contact.email);
  const phone = Boolean(profile.contact.phone);
  const profileLink =
    profile.links.some((l) => l.kind !== "portfolio" && l.kind !== "other") ||
    links.some((u) => /linkedin\.com|github\.com/i.test(u));
  const name = Boolean(profile.name);

  const unique = [...new Set(headings)];
  const coreSections = unique.filter((h) => CORE.includes(h));
  const otherSections = unique.filter((h) => !CORE.includes(h) && h !== "contact").length;
  const dateRanges = (text.match(new RegExp(DATE_RANGE_RE.source, "gi")) ?? []).length;

  const negatives = NEGATIVE_PATTERNS.filter((n) => (text.match(n.re) ?? []).length >= n.min).map((n) => n.label);
  // Long-form prose: resumes are dense with short lines; essays/reports are walls of text.
  const proseHeavy = wordsPerPage > 1100 && coreSections.length < 3;

  let score = 0;
  if (email) score += 3;
  if (phone) score += 1;
  if (profileLink) score += 1;
  if (name) score += 1;
  score += Math.min(4, coreSections.length) * 2;
  score += Math.min(2, otherSections);
  if (dateRanges >= 1) score += 1;
  if (dateRanges >= 3) score += 1;
  score -= negatives.length * 4;
  if (proseHeavy) score -= 3;

  const hasContact = email || phone || profileLink;
  const enoughStructure = coreSections.length >= 2 || (coreSections.length === 1 && dateRanges >= 2 && otherSections >= 1);
  // A real resume can mention e.g. "invoice" in a bullet, so negatives only veto weakly structured documents.
  const vetoed = (negatives.length > 0 && coreSections.length < 3) || proseHeavy;
  const isResume = hasContact && enoughStructure && !vetoed && score >= 9;

  let reason = "";
  if (!isResume) {
    if (vetoed && negatives.length) reason = `This looks like ${negatives[0]}, not a resume.`;
    else if (proseHeavy) reason = "This document reads like long-form text (an essay or report), not a resume.";
    else if (!hasContact && !enoughStructure)
      reason = "We couldn't find contact details or standard resume sections (Experience, Education, Skills, Projects).";
    else if (!hasContact) reason = "We couldn't find any contact details (email, phone or LinkedIn/GitHub) — every resume needs one.";
    else if (!enoughStructure)
      reason = `We only found ${coreSections.length ? `a “${coreSections[0]}” section` : "no standard sections"}. A resume should include at least two of Experience, Education, Skills or Projects.`;
    else reason = "This document doesn't have enough resume structure to build a portfolio from.";
  }

  return {
    isResume,
    score,
    reason,
    signals: { email, phone, profileLink, name, coreSections, otherSections, dateRanges, words, wordsPerPage: Math.round(wordsPerPage), negatives },
  };
}
