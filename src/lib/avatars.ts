/**
 * Illustrated avatars a portfolio can show in its hero. Every template picks a
 * default that matches its art direction; the owner can swap or hide it in the
 * studio's Design tab. Files live in /public/avatars and are inlined as data
 * URIs when the site is exported, so the downloaded HTML still has zero
 * external requests.
 */
export const AVATAR_IDS = [
  "curly",
  "earbuds",
  "selfie",
  "lookup",
  "crayon",
  "doodle",
  "chibi",
  "moody",
  "nightdesk",
  "painted",
] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export interface AvatarDef {
  id: AvatarId;
  label: string;
  file: string;
  width: number;
  height: number;
  /**
   * circle  – round cut-out with its own background
   * cutout  – transparent background, figure only
   * ink     – black line art on transparent (sits on paper)
   * frame   – rectangular illustration with its own background
   * scene   – full illustrated scene (wide setting around the person)
   */
  shape: "circle" | "cutout" | "ink" | "frame" | "scene";
  /** Dominant background colour, used for placeholders while the image loads. */
  tone: string;
}

export const AVATARS: AvatarDef[] = [
  { id: "curly", label: "Curly & glasses", file: "curly.webp", width: 520, height: 520, shape: "circle", tone: "#c81f26" },
  { id: "earbuds", label: "Earbuds", file: "earbuds.webp", width: 520, height: 520, shape: "circle", tone: "#c81f2c" },
  { id: "selfie", label: "Mirror selfie", file: "selfie.webp", width: 600, height: 515, shape: "cutout", tone: "#f2efe8" },
  { id: "lookup", label: "Looking up", file: "lookup.webp", width: 660, height: 880, shape: "frame", tone: "#fd4b4b" },
  { id: "crayon", label: "Crayon sketch", file: "crayon.webp", width: 420, height: 604, shape: "frame", tone: "#e2c49e" },
  { id: "doodle", label: "Ink doodle", file: "doodle.webp", width: 560, height: 569, shape: "ink", tone: "#f3f4ec" },
  { id: "chibi", label: "Red tee", file: "chibi.webp", width: 236, height: 236, shape: "frame", tone: "#fe0002" },
  { id: "moody", label: "Black shirt", file: "moody.webp", width: 600, height: 600, shape: "frame", tone: "#5e5d59" },
  { id: "nightdesk", label: "Late-night coding", file: "nightdesk.webp", width: 680, height: 680, shape: "scene", tone: "#2f1b3e" },
  { id: "painted", label: "Painted desk", file: "painted.webp", width: 720, height: 720, shape: "scene", tone: "#242328" },
];

export function getAvatar(id: string | undefined | null): AvatarDef | null {
  return AVATARS.find((a) => a.id === id) ?? null;
}

export function isAvatarChoice(v: unknown): v is AvatarId | "none" {
  return v === "none" || (typeof v === "string" && (AVATAR_IDS as readonly string[]).includes(v));
}

/** What a template actually receives: the image plus a URL that works where it's rendered. */
export interface ResolvedAvatar extends AvatarDef {
  src: string;
  alt: string;
}

export function resolveAvatar(
  choice: AvatarId | "none" | undefined,
  templateDefault: AvatarId,
  name: string,
  src: (file: string) => string,
): ResolvedAvatar | null {
  if (choice === "none") return null;
  const def = getAvatar(choice) ?? getAvatar(templateDefault);
  if (!def) return null;
  return { ...def, src: src(def.file), alt: name ? `Illustrated portrait of ${name}` : "Illustrated portrait" };
}
