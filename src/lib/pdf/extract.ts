import { getDocumentProxy } from "unpdf";
import { AppError } from "../errors";

/**
 * A visual line of text reconstructed from pdf.js text items.
 * We keep typography (size / bold) and embedded hyperlinks because they are
 * strong signals for the parser (name = biggest text, headings = bold caps,
 * "GitHub" text may hide the real URL behind a link annotation).
 */
export interface PdfLine {
  text: string;
  /** Pieces of the line separated by a large horizontal gap (e.g. right-aligned dates). */
  segments: string[];
  fontSize: number;
  bold: boolean;
  page: number;
  y: number;
  x: number;
  /** Column index within the page (0 = main/first column). */
  column: number;
  links: string[];
}

export interface PdfExtraction {
  lines: PdfLine[];
  pages: number;
  links: string[];
  layout: "single-column" | "multi-column";
  charCount: number;
}

interface RawItem {
  str: string;
  x: number;
  y: number;
  w: number;
  size: number;
  bold: boolean;
}

interface LinkRect {
  url: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const MAX_PAGES = 10;

export async function extractPdf(data: Uint8Array): Promise<PdfExtraction> {
  let pdf;
  try {
    pdf = await getDocumentProxy(data);
  } catch (err) {
    const name = (err as { name?: string })?.name ?? "";
    if (name === "PasswordException") {
      throw new AppError("ENCRYPTED_PDF", "This PDF is password-protected. Please upload an unlocked copy.", 422);
    }
    throw new AppError("CORRUPT_PDF", "We couldn't open this PDF. The file may be damaged or not a real PDF.", 422);
  }

  if (pdf.numPages > MAX_PAGES) {
    throw new AppError(
      "TOO_MANY_PAGES",
      `This document has ${pdf.numPages} pages. Resumes up to ${MAX_PAGES} pages are supported.`,
      422,
    );
  }

  const lines: PdfLine[] = [];
  const allLinks = new Set<string>();
  let multiColumn = false;
  let charCount = 0;

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    // Loading the operator list populates commonObjs so we can read font weight.
    try {
      await page.getOperatorList();
    } catch {
      /* font info is a nice-to-have */
    }
    const content = await page.getTextContent();

    const items: RawItem[] = [];
    for (const raw of content.items as Array<Record<string, unknown>>) {
      const str = typeof raw.str === "string" ? raw.str : "";
      if (!str.trim()) continue;
      const t = raw.transform as number[];
      const size = Math.abs(t[3]) || Math.hypot(t[2], t[3]) || (raw.height as number) || 10;
      let bold = false;
      try {
        const font = page.commonObjs.get(raw.fontName as string) as { bold?: boolean; name?: string } | undefined;
        bold = Boolean(font?.bold) || /bold|black|heavy|semibold/i.test(font?.name ?? "");
      } catch {
        bold = false;
      }
      items.push({ str, x: t[4], y: t[5], w: (raw.width as number) || str.length * size * 0.5, size, bold });
      charCount += str.trim().length;
    }

    const linkRects: LinkRect[] = [];
    try {
      const annotations = await page.getAnnotations();
      for (const a of annotations as Array<Record<string, unknown>>) {
        const url = (a.url as string) || (a.unsafeUrl as string);
        if (a.subtype === "Link" && url) {
          const [x1, y1, x2, y2] = a.rect as number[];
          linkRects.push({ url, x1, y1, x2, y2 });
          allLinks.add(url);
        }
      }
    } catch {
      /* ignore annotation failures */
    }

    const columns = splitColumns(items, viewport.width);
    if (columns.length > 1) multiColumn = true;
    columns.forEach((col, i) => {
      lines.push(...buildLines(col, p, linkRects, i));
    });
    page.cleanup();
  }

  await Promise.resolve((pdf as { destroy?: () => Promise<void> }).destroy?.()).catch(() => undefined);

  return {
    lines: lines.filter((l) => !/^(page\s*)?\d+\s*(of|\/)\s*\d+$/i.test(l.text) && !/^page \d+$/i.test(l.text)),
    pages: lines.length ? Math.max(...lines.map((l) => l.page)) : 0,
    links: [...allLinks],
    layout: multiColumn ? "multi-column" : "single-column",
    charCount,
  };
}

/**
 * Detects sidebar / two-column layouts by looking for a vertical "gutter":
 * an x position that (almost) no text item crosses, with real content on both
 * sides. Returns the columns ordered with the column holding the largest text
 * (usually the name) first.
 */
export function splitColumns(items: RawItem[], pageWidth: number): RawItem[][] {
  if (items.length < 20) return [items];
  const totalChars = items.reduce((n, i) => n + i.str.length, 0);
  let best: { x: number; crossings: number } | null = null;

  for (let x = pageWidth * 0.22; x <= pageWidth * 0.78; x += 2) {
    let crossings = 0;
    let leftChars = 0;
    let rightChars = 0;
    let leftLines = new Set<number>();
    let rightLines = new Set<number>();
    for (const it of items) {
      const x2 = it.x + it.w;
      if (it.x < x - 1 && x2 > x + 1) crossings++;
      else if (x2 <= x + 1) {
        leftChars += it.str.length;
        leftLines.add(Math.round(it.y));
      } else {
        rightChars += it.str.length;
        rightLines.add(Math.round(it.y));
      }
    }
    const balanced =
      leftChars > totalChars * 0.15 && rightChars > totalChars * 0.15 && leftLines.size >= 8 && rightLines.size >= 8;
    if (!balanced) continue;
    // Allow a few crossings for a full-width header/name.
    if (crossings <= Math.max(1, items.length * 0.02) && (!best || crossings < best.crossings)) {
      best = { x, crossings };
    }
    leftLines = new Set();
    rightLines = new Set();
  }

  if (!best) return [items];

  // Make sure the columns really interleave vertically (not just a right-aligned date column).
  const left = items.filter((i) => i.x + i.w <= best!.x + 1);
  const right = items.filter((i) => i.x >= best!.x - 1 && !(i.x + i.w <= best!.x + 1));
  const crossing = items.filter((i) => !left.includes(i) && !right.includes(i));
  const rightIsShortLabels = right.every((i) => i.str.length < 28);
  const leftIsShortLabels = left.every((i) => i.str.length < 28);
  if (rightIsShortLabels || leftIsShortLabels) return [items];

  const maxSize = (arr: RawItem[]) => arr.reduce((m, i) => Math.max(m, i.size), 0);
  const cols = maxSize(left) >= maxSize(right) ? [left, right] : [right, left];
  if (crossing.length) cols[0] = [...crossing, ...cols[0]];
  return cols;
}

function buildLines(items: RawItem[], page: number, linkRects: LinkRect[], column: number): PdfLine[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: RawItem[][] = [];
  for (const it of sorted) {
    const g = groups[groups.length - 1];
    if (g && Math.abs(g[0].y - it.y) <= Math.max(2, Math.min(g[0].size, it.size) * 0.45)) g.push(it);
    else groups.push([it]);
  }

  return groups.map((g) => {
    g.sort((a, b) => a.x - b.x);
    const segments: string[] = [];
    let current = "";
    let lastEnd = -Infinity;
    let boldChars = 0;
    let chars = 0;
    let fontSize = 0;
    for (const it of g) {
      const gap = it.x - lastEnd;
      if (current && gap > it.size * 1.6) {
        segments.push(current.trim());
        current = it.str;
      } else if (current && gap > it.size * 0.12 && !current.endsWith(" ") && !it.str.startsWith(" ")) {
        current += " " + it.str;
      } else {
        current += it.str;
      }
      lastEnd = it.x + it.w;
      const n = it.str.trim().length;
      chars += n;
      if (it.bold) boldChars += n;
      fontSize = Math.max(fontSize, it.size);
    }
    if (current.trim()) segments.push(current.trim());

    const minX = g[0].x;
    const maxX = Math.max(...g.map((i) => i.x + i.w));
    const y = g[0].y;
    const links = linkRects
      .filter((r) => y >= r.y1 - 3 && y <= r.y2 + 1 && r.x2 >= minX - 2 && r.x1 <= maxX + 2)
      .map((r) => r.url);

    const cleaned = segments.map(normalizeText).filter(Boolean);
    return {
      text: cleaned.join("  "),
      segments: cleaned,
      fontSize: Math.round(fontSize * 10) / 10,
      bold: chars > 0 && boldChars / chars > 0.6,
      page,
      y,
      x: minX,
      column,
      links,
    };
  });
}

export function normalizeText(s: string): string {
  return s
    .replace(/ﬀ/g, "ff")
    .replace(/ﬁ/g, "fi")
    .replace(/ﬂ/g, "fl")
    .replace(/ﬃ/g, "ffi")
    .replace(/ﬄ/g, "ffl")
    .replace(/[  -​]/g, " ")
    .replace(/[-]/g, "•") // private-use glyphs are almost always icon bullets
    .replace(/\s+/g, " ")
    .trim();
}
