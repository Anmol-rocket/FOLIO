import { z } from "zod";
import type { AvatarId } from "./avatars";

/**
 * Canonical profile model produced by the parser and consumed by every
 * portfolio template. Every field is optional-by-emptiness: templates hide
 * anything that is empty, so we never have to invent data.
 */

const str = z.string().default("");
const strList = z.array(z.string()).default([]);

export const LinkKindSchema = z.enum([
  "linkedin",
  "github",
  "portfolio",
  "twitter",
  "leetcode",
  "codeforces",
  "kaggle",
  "medium",
  "behance",
  "dribbble",
  "stackoverflow",
  "other",
]);
export type LinkKind = z.infer<typeof LinkKindSchema>;

export const LinkSchema = z.object({
  kind: LinkKindSchema.catch("other"),
  label: str,
  url: z.string(),
});
export type ProfileLink = z.infer<typeof LinkSchema>;

export const EducationSchema = z.object({
  institution: str,
  degree: str,
  location: str,
  startDate: str,
  endDate: str,
  grade: str,
  details: strList,
});
export type Education = z.infer<typeof EducationSchema>;

export const ExperienceSchema = z.object({
  role: str,
  company: str,
  location: str,
  startDate: str,
  endDate: str,
  type: z.enum(["work", "internship"]).catch("work"),
  bullets: strList,
});
export type Experience = z.infer<typeof ExperienceSchema>;

export const ProjectSchema = z.object({
  name: str,
  description: str,
  bullets: strList,
  tech: strList,
  link: str,
  date: str,
});
export type Project = z.infer<typeof ProjectSchema>;

export const SkillGroupSchema = z.object({
  category: str,
  items: strList,
});
export type SkillGroup = z.infer<typeof SkillGroupSchema>;

export const CertificationSchema = z.object({
  title: z.string(),
  issuer: str,
  date: str,
  link: str,
});
export type Certification = z.infer<typeof CertificationSchema>;

export const ExtraSectionSchema = z.object({
  title: z.string(),
  items: strList,
});
export type ExtraSection = z.infer<typeof ExtraSectionSchema>;

export const ProfileSchema = z.object({
  name: str,
  headline: str,
  about: str,
  contact: z
    .object({ email: str, phone: str, location: str })
    .default({ email: "", phone: "", location: "" }),
  links: z.array(LinkSchema).default([]),
  education: z.array(EducationSchema).default([]),
  experience: z.array(ExperienceSchema).default([]),
  projects: z.array(ProjectSchema).default([]),
  skills: z.array(SkillGroupSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
  achievements: strList,
  extras: z.array(ExtraSectionSchema).default([]),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const SECTION_KEYS = [
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
  "achievements",
  "extras",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  about: "About me",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
  achievements: "Achievements",
  extras: "More sections",
  contact: "Contact",
};

export type ParseEngine = "rules" | "ai";

export interface ParseMeta {
  engine: ParseEngine;
  provider?: string;
  pages: number;
  durationMs: number;
  fileName: string;
  warnings: string[];
  /** Which canonical sections were detected in the source document */
  detected: Record<SectionKey | "name" | "headline", boolean>;
  layout: "single-column" | "multi-column";
}

export interface ParseResponse {
  profile: Profile;
  meta: ParseMeta;
}

export const TEMPLATE_IDS = ["studio", "canvas", "midnight", "editorial", "bento", "swiss", "brutal", "ledger"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

/** Per-portfolio presentation settings (the "document" the studio edits). */
export interface PortfolioSettings {
  template: TemplateId;
  accent: string;
  hidden: SectionKey[];
  /** Hero illustration; undefined = the template's own pick, "none" = hidden. */
  avatar?: AvatarId | "none";
}

export interface PortfolioDoc {
  profile: Profile;
  settings: PortfolioSettings;
  meta?: ParseMeta;
  updatedAt: number;
}

export function emptyProfile(): Profile {
  return ProfileSchema.parse({});
}
