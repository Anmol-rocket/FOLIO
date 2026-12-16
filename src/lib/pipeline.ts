import { AppError } from "./errors";
import { getLlmConfig, llmParse } from "./llm";
import { extractPdf } from "./pdf/extract";
import { parseFromLines } from "./parser";
import { assessResume } from "./parser/detect";
import { classifyUrl, normalizeUrl, urlKey } from "./parser/patterns";
import type { ParseResponse, Profile, SectionKey } from "./types";

export const MAX_UPLOAD_BYTES = (Number(process.env.MAX_UPLOAD_MB) || 5) * 1024 * 1024;

export function assertPdfBytes(bytes: Uint8Array) {
  if (!bytes.length) throw new AppError("EMPTY_FILE", "The uploaded file is empty.", 400);
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new AppError("TOO_LARGE", `The file is larger than ${Math.round(MAX_UPLOAD_BYTES / 1048576)} MB.`, 413);
  }
  // Every PDF starts with "%PDF-" (allowing for a little leading junk, as readers do)
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 1024));
  if (!head.includes("%PDF-")) {
    throw new AppError("INVALID_TYPE", "This file isn't a PDF. Please upload your resume as a .pdf file.", 415);
  }
}

/**
 * Full backend pipeline: validate → extract text/links/layout → rule-based parse
 * → (optional) LLM parse grounded against the source → final structured profile.
 */
export async function processResume(
  bytes: Uint8Array,
  fileName: string,
  opts: { allowLlm?: boolean } = {},
): Promise<ParseResponse> {
  const started = Date.now();
  assertPdfBytes(bytes);

  const extraction = await extractPdf(bytes);
  if (extraction.charCount < 40) {
    throw new AppError("NO_TEXT", "We couldn't find selectable text in this PDF — it looks like a scanned image.", 422);
  }

  const rules = parseFromLines(extraction);

  // Strict gate: decide it's really a resume before doing any further (or paid AI) work.
  const assessment = assessResume(extraction.lines, extraction.pages, extraction.links, rules.profile, rules.headings);
  if (!assessment.isResume) {
    throw new AppError("NOT_A_RESUME", assessment.reason, 422);
  }
  const warnings = [...rules.warnings];
  let profile = rules.profile;
  let engine: "rules" | "ai" = "rules";
  let provider: string | undefined;

  const llm = opts.allowLlm === false ? null : getLlmConfig();
  if (llm) {
    try {
      const sourceText = extraction.lines.map((l) => l.text).join("\n");
      const ai = await llmParse(llm, sourceText, extraction.links);
      profile = groundAndMerge(ai, rules.profile, sourceText, extraction.links);
      engine = "ai";
      provider = `${llm.provider}:${llm.model}`;
      // Rule warnings about missing sections may no longer apply
      warnings.length = 0;
      if (!profile.name) warnings.push("We couldn't confidently detect your name — add it in the editor.");
      if (!profile.contact.email) warnings.push("No email address was found in the resume.");
    } catch (err) {
      console.warn("[folio] LLM parse failed, using rule-based result:", (err as Error).message);
      warnings.push("AI parsing was unavailable, so the built-in parser was used.");
    }
  }

  return {
    profile,
    meta: {
      engine,
      provider,
      pages: extraction.pages,
      durationMs: Date.now() - started,
      fileName,
      warnings,
      detected: detectedSections(profile),
      layout: extraction.layout,
    },
  };
}

export function detectedSections(p: Profile): Record<SectionKey | "name" | "headline", boolean> {
  return {
    name: Boolean(p.name),
    headline: Boolean(p.headline),
    about: Boolean(p.about),
    experience: p.experience.length > 0,
    projects: p.projects.length > 0,
    skills: p.skills.length > 0,
    education: p.education.length > 0,
    certifications: p.certifications.length > 0,
    achievements: p.achievements.length > 0,
    extras: p.extras.length > 0,
    contact: Boolean(p.contact.email || p.contact.phone || p.links.length),
  };
}

/**
 * LLMs occasionally hallucinate contact details or URLs. Anything verifiable
 * (email, phone, links, name) must literally appear in the source document,
 * otherwise we fall back to the deterministic parser's value.
 */
export function groundAndMerge(ai: Profile, rules: Profile, source: string, pdfLinks: string[]): Profile {
  const src = source.toLowerCase();
  const srcDigits = source.replace(/\D/g, "");
  const linkKeys = new Set([...pdfLinks.map(urlKey), ...rules.links.map((l) => urlKey(l.url))]);
  const grounded = (url: string) => {
    const k = urlKey(normalizeUrl(url));
    return linkKeys.has(k) || src.includes(k);
  };

  const out: Profile = structuredClone(ai);
  if (!out.name || !src.includes(out.name.toLowerCase().split(" ")[0])) out.name = rules.name;
  if (out.contact.email && !src.includes(out.contact.email.toLowerCase()) && !pdfLinks.some((l) => l.toLowerCase().includes(out.contact.email.toLowerCase())))
    out.contact.email = rules.contact.email;
  out.contact.email ||= rules.contact.email;
  if (out.contact.phone && !srcDigits.includes(out.contact.phone.replace(/\D/g, ""))) out.contact.phone = rules.contact.phone;
  out.contact.phone ||= rules.contact.phone;
  out.contact.location ||= rules.contact.location;

  const links = [...out.links.filter((l) => l.url && grounded(l.url)), ...rules.links];
  const seen = new Set<string>();
  out.links = links
    .map((l) => ({ ...l, url: normalizeUrl(l.url), ...classifyUrl(normalizeUrl(l.url)) }))
    .filter((l) => {
      const k = urlKey(l.url);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

  out.projects = out.projects.map((p, i) => ({
    ...p,
    link: p.link && grounded(p.link) ? normalizeUrl(p.link) : rules.projects[i]?.link && rules.projects[i].name === p.name ? rules.projects[i].link : "",
  }));
  out.certifications = out.certifications.map((c) => ({ ...c, link: c.link && grounded(c.link) ? normalizeUrl(c.link) : "" }));

  // Fill sections the model missed but the rules found
  for (const key of ["about", "headline"] as const) out[key] ||= rules[key];
  for (const key of ["education", "experience", "projects", "skills", "certifications", "achievements", "extras"] as const) {
    if (!out[key].length && rules[key].length) (out as Record<string, unknown>)[key] = rules[key];
  }
  return out;
}
