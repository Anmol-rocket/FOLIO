import type { ComponentType } from "react";
import type { TemplateId } from "@/lib/types";
import type { AvatarId } from "@/lib/avatars";
import { BentoTemplate, bentoCss } from "./bento";
import { CanvasTemplate, canvasCss } from "./canvas";
import { EditorialTemplate, editorialCss } from "./editorial";
import { MidnightTemplate, midnightCss } from "./midnight";
import { SwissTemplate, swissCss } from "./swiss";
import { BrutalTemplate, brutalCss } from "./brutal";
import { StudioTemplate, studioCss } from "./studio";
import { LedgerTemplate, ledgerCss } from "./ledger";
import type { TemplateProps } from "./shared";

export interface TemplateDef {
  id: TemplateId;
  name: string;
  tagline: string;
  description: string;
  /** Preview swatch colours for the picker [background, surface, text] */
  swatch: [string, string, string];
  accents: string[];
  /** Default hero illustration, chosen to match the template's art direction. */
  avatar: AvatarId;
  /** Self-hosted variable fonts (in /public/fonts) — inlined on export so the site works offline. */
  fonts: FontFile[];
  css: (accent: string) => string;
  Component: ComponentType<TemplateProps>;
}

export interface FontFile {
  family: string;
  file: string;
  weight: string;
  style?: "normal" | "italic";
  stretch?: string;
}

const F = {
  montserrat: { family: "Montserrat", file: "montserrat-latin-wght-normal.woff2", weight: "100 900" },
  inter: { family: "Inter", file: "inter-latin-wght-normal.woff2", weight: "100 900" },
  mono: { family: "JetBrains Mono", file: "jetbrains-mono-latin-wght-normal.woff2", weight: "100 800" },
  fraunces: { family: "Fraunces", file: "fraunces-latin-opsz-normal.woff2", weight: "100 900" },
  frauncesItalic: { family: "Fraunces", file: "fraunces-latin-opsz-italic.woff2", weight: "100 900", style: "italic" },
  grotesk: { family: "Space Grotesk", file: "space-grotesk-latin-wght-normal.woff2", weight: "300 700" },
  interTight: { family: "Inter Tight", file: "inter-tight-latin-wght-normal.woff2", weight: "100 900" },
  archivo: { family: "Archivo", file: "archivo-latin-wdth-normal.woff2", weight: "100 900", stretch: "62% 125%" },
  spaceMono: { family: "Space Mono", file: "space-mono-latin-400-normal.woff2", weight: "400" },
  spaceMonoBold: { family: "Space Mono", file: "space-mono-latin-700-normal.woff2", weight: "700" },
  bricolage: { family: "Bricolage Grotesque", file: "bricolage-grotesque-latin-opsz-normal.woff2", weight: "200 800" },
  instrumentItalic: { family: "Instrument Serif", file: "instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  newsreader: { family: "Newsreader", file: "newsreader-latin-wght-normal.woff2", weight: "200 800" },
  newsreaderItalic: { family: "Newsreader", file: "newsreader-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
} satisfies Record<string, FontFile>;

/** Build @font-face rules; `src(file)` returns a URL or a data: URI. */
export function fontFaceCss(fonts: FontFile[], src: (file: string) => string): string {
  return fonts
    .map(
      (f) =>
        `@font-face{font-family:"${f.family}";font-style:${f.style ?? "normal"};font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ""}font-display:swap;src:url("${src(f.file)}") format("woff2")}`,
    )
    .join("\n");
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "studio",
    name: "Studio",
    tagline: "Creative agency energy",
    description: "Endless name marquee, oversized work rows that expand on click and serif-italic accents. For designers & makers.",
    swatch: ["#ecebe6", "#141413", "#141413"],
    accents: ["#ff4d00", "#2b59ff", "#0b8f6a", "#c2185b", "#141413"],
    avatar: "curly",
    fonts: [F.bricolage, F.instrumentItalic],
    css: studioCss,
    Component: StudioTemplate,
  },
  {
    id: "canvas",
    name: "Canvas",
    tagline: "Clean product showcase",
    description: "Bright white canvas, rounded showcase cards and pill buttons. Polished and recruiter-friendly.",
    swatch: ["#ffffff", "#f1f4f7", "#0a1317"],
    accents: ["#0064e0", "#a121ce", "#1e7f3a", "#e41e3f", "#b45309"],
    avatar: "painted",
    fonts: [F.montserrat],
    css: canvasCss,
    Component: CanvasTemplate,
  },
  {
    id: "midnight",
    name: "Midnight",
    tagline: "Dark, developer-first",
    description: "Terminal-flavoured hero, glowing timeline and mono accents. Built for engineers.",
    swatch: ["#07080c", "#0e1017", "#e7e9f0"],
    accents: ["#8b6dff", "#22d3ee", "#34d399", "#f472b6", "#fbbf24"],
    avatar: "nightdesk",
    fonts: [F.inter, F.mono],
    css: midnightCss,
    Component: MidnightTemplate,
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Magazine-grade typography",
    description: "Warm paper, towering serif masthead and ruled entries. Timeless and distinctive.",
    swatch: ["#f6f1e7", "#efe7d6", "#1d1b16"],
    accents: ["#c2410c", "#1d4ed8", "#166534", "#7e22ce", "#0f766e"],
    avatar: "crayon",
    fonts: [F.fraunces, F.frauncesItalic, F.inter],
    css: editorialCss,
    Component: EditorialTemplate,
  },
  {
    id: "bento",
    name: "Bento",
    tagline: "Playful modular grid",
    description: "Every section becomes a tile. Bold, modern and great on mobile.",
    swatch: ["#efefec", "#ffffff", "#121212"],
    accents: ["#d43d00", "#0064e0", "#047857", "#a121ce", "#e11d48"],
    avatar: "selfie",
    fonts: [F.grotesk],
    css: bentoCss,
    Component: BentoTemplate,
  },
  {
    id: "swiss",
    name: "Swiss",
    tagline: "Grid-strict & bold",
    description: "International Typographic Style: oversized grotesk, numbered sections and rows that flood with colour on hover.",
    swatch: ["#ffffff", "#ffffff", "#111111"],
    accents: ["#e30613", "#0047bb", "#cc3f00", "#00875a", "#111111"],
    avatar: "doodle",
    fonts: [F.interTight],
    css: swissCss,
    Component: SwissTemplate,
  },
  {
    id: "brutal",
    name: "Brutal",
    tagline: "Loud, tactile, memorable",
    description: "Neo-brutalist cards with hard shadows, a skills ticker, sticker labels and buttons that press when clicked.",
    swatch: ["#fbf7ee", "#ffffff", "#0d0d0d"],
    accents: ["#ffd23f", "#ff7aa2", "#7ae0ff", "#b4f461", "#ff8a3d"],
    avatar: "lookup",
    fonts: [F.archivo, F.spaceMono, F.spaceMonoBold],
    css: brutalCss,
    Component: BrutalTemplate,
  },
  {
    id: "ledger",
    name: "Ledger",
    tagline: "Typeset CV, print-ready",
    description: "Your résumé as a beautifully typeset paper document with collapsible entries. Prints as a clean CV.",
    swatch: ["#e7e4dd", "#fffdf8", "#1f1d1a"],
    accents: ["#8a1c1c", "#1f3a5f", "#2f5d50", "#7a5c1e", "#1f1d1a"],
    avatar: "moody",
    fonts: [F.newsreader, F.newsreaderItalic, F.inter],
    css: ledgerCss,
    Component: LedgerTemplate,
  }
];

export function getTemplate(id: string | undefined): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
