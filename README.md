<div align="center">

<img src="public/favicon.svg" width="72" alt="Folio logo" />

# Folio
#### by Work2Hire

**Upload a PDF resume and get a polished, animated, responsive portfolio website in seconds. No forms, no sign-up, no database.**

### 🔗 Live demo: **[folio-three-ivory-20.vercel.app](https://folio-three-ivory-20.vercel.app/)**

[![Live demo](https://img.shields.io/badge/Live%20demo-folio--three--ivory--20.vercel.app-0064e0?style=for-the-badge&logo=vercel&logoColor=white)](https://folio-three-ivory-20.vercel.app/)
[![Repo](https://img.shields.io/badge/GitHub-Anmol--rocket%2FFOLIO-0a1317?style=for-the-badge&logo=github)](https://github.com/Anmol-rocket/FOLIO)

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · pdf.js · Zod · Vitest

[![Folio landing page](docs/screenshots/01-landing.png)](https://folio-three-ivory-20.vercel.app/)

</div>

---

## Table of contents

0. [Live demo](#live-demo)
1. [What is Folio?](#what-is-folio)
2. [Feature highlights](#feature-highlights)
3. [The 8 templates](#the-8-templates)
4. [Assessment requirement checklist](#assessment-requirement-checklist)
5. [Quick start](#quick-start)
6. [Configuration (optional AI parsing)](#configuration-optional-ai-parsing)
7. [Architecture](#architecture)
8. [How the resume parser works](#how-the-resume-parser-works)
9. [API reference](#api-reference)
10. [Error handling](#error-handling)
11. [Performance & Lighthouse report](#performance--lighthouse-report)
12. [Screenshots](#screenshots)
13. [Project structure](#project-structure)
14. [Testing](#testing)
15. [Design system](#design-system)
16. [Privacy & security](#privacy--security)
17. [Known limitations & roadmap](#known-limitations--roadmap)

---

## Live demo

**👉 https://folio-three-ivory-20.vercel.app/** (deployed on Vercel)

Try it in 10 seconds:
1. Open the link and click **Aarav** (single-column) or **Priya** (two-column) under *"No resume handy? Borrow one"*, or drop your own PDF resume.
2. In the studio, use **‹ ›** to cycle through the 8 templates, switch device frames, and edit anything in the **Content** tab.
3. Click **Share** for a live link, or **Download** for a self-contained website.

---

## What is Folio?

Folio turns a resume into a personal website automatically. A candidate uploads a PDF, and the backend reads it: text, font weights, multi-column layouts and even hyperlinks hidden behind words like "GitHub". The content is organised into a structured profile and rendered into one of **8 designer templates**. From there the candidate can:

- **preview** it in desktop, tablet and phone frames,
- **fine-tune** any detail in a structured editor (optional; nothing has to be typed),
- **share** a link, with the whole portfolio compressed into the URL so no database is needed,
- **download** a real website: one self-contained `.html` file with fonts embedded, no JavaScript and zero external requests.

---

## Feature highlights

| | |
|---|---|
| **Zero data entry** | Name, headline, about, experience & internships, projects, skills, education, certifications, achievements, extra sections (Positions of Responsibility, Languages…), contact details and links are all extracted automatically. |
| **Layout-aware parser** | Uses font size and weight to find the name and headings, detects **two-column / sidebar** resumes, and maps **embedded hyperlinks** to the right line. |
| **8 templates** | Canvas, Midnight, Editorial, Bento, Swiss, Brutal, Studio and Ledger. Each has 5 accent colours plus a custom colour picker. |
| **Illustrated portraits & resume highlights** | Every template has a hero illustration that matches its style, and you can pick from 10 portraits (or hide it) in the Design tab. Heroes also show facts read straight from the resume: current or previous role, years of full-time experience, internships, project count and CGPA. Nothing is made up, and anything that can't be found is left out. |
| **Subtle motion & interaction** | Scroll-reveal sections, a reading-progress bar, hover fills, marquees, expanding project rows and press-down buttons. It is **all CSS**: no JS ships, and `prefers-reduced-motion` is respected. |
| **Live studio** | WYSIWYG preview with device frames and template cycling (‹ ›). There is a structured editor (reorder, add, delete, hide), a parse report and a one-click reset to the original extraction. |
| **Never invents data** | Missing sections are hidden. Optional AI output is **grounded**: emails, phones and URLs must exist in the PDF. |
| **No database** | The working copy lives in `localStorage`. Share links carry the data in the URL fragment, which is never sent to a server. |
| **Real website export** | A single HTML file (52–273 KB) that works offline and can be hosted on GitHub Pages, Netlify or Vercel. |
| **Production-grade errors** | Wrong type, empty, oversize, corrupt, encrypted, scanned and non-resume files, plus network failures and cancelled uploads. Each gets a friendly message and how to fix it. |
| **Fast & accessible** | Every generated portfolio scores **97–100 on Lighthouse Performance and 100 on Accessibility, Best Practices and SEO** (mobile). [See the report](#performance--lighthouse-report). |

---

## The 8 templates

All templates are pure React components rendered to static HTML. They are responsive at 1023/767/479 px, hide empty sections, and animate gently using CSS scroll-driven animations.

| Template | Personality | Signature interactions |
|---|---|---|
| **Studio** *(default)* | Creative-agency energy | Endless **name marquee**, oversized work rows that **expand on click**, reverse-scrolling skills band, underline wipes |
| **Canvas** | Clean product showcase (matches the app's design system) | Floating orb, cards lift on hover, project letters shift, chips invert |
| **Midnight** | Dark, developer-first | Glowing timeline dots, numbered sections, terminal contact card |
| **Editorial** | Magazine serif on warm paper | Drop-cap lede, underline-draw links, sliding index rows |
| **Bento** | Playful modular grid | Tiles lift, avatar tilts, hero ring expands, skill chips pop |
| **Swiss** | International Typographic Style | Rows **flood with colour** on hover, red block morphs into a circle, sticky section numbers, arrows slide in |
| **Brutal** | Neo-brutalist, loud & tactile | Infinite **skills ticker**, buttons that **press down** on click, sticker labels, wobbly chips |
| **Ledger** | Typeset paper CV, print-ready | Collapsible entries with rotating markers, accent rule grows on hover, **prints as a clean CV** |

| | | | |
|---|---|---|---|
| ![Canvas](docs/screenshots/templates/canvas-desktop.jpg) **Canvas** | ![Midnight](docs/screenshots/templates/midnight-desktop.jpg) **Midnight** | ![Editorial](docs/screenshots/templates/editorial-desktop.jpg) **Editorial** | ![Bento](docs/screenshots/templates/bento-desktop.jpg) **Bento** |
| ![Swiss](docs/screenshots/templates/swiss-desktop.jpg) **Swiss** | ![Brutal](docs/screenshots/templates/brutal-desktop.jpg) **Brutal** | ![Studio](docs/screenshots/templates/studio-desktop.jpg) **Studio** | ![Ledger](docs/screenshots/templates/ledger-desktop.jpg) **Ledger** |

> 💡 Open the ready-made exports in [`docs/examples/`](docs/examples) (e.g. `docs/examples/studio.html`) directly in a browser to try the interactions offline.

---

## Assessment requirement checklist

| Requirement (IIIT Kota × Work2Hire brief) | Status | Where |
|---|---|---|
| Resume upload (PDF) | ✅ | Drag & drop / picker with real upload progress: `components/landing/upload-panel.tsx`, `hooks/use-resume-upload.ts` |
| Resume parsing | ✅ | `lib/pdf/extract.ts` (pdf.js via `unpdf`), `lib/parser/*` |
| Backend processing | ✅ | `POST /api/parse` → `lib/pipeline.ts` |
| Structured profile data | ✅ | Zod schema `lib/types.ts` |
| Portfolio generation | ✅ | 8 templates in `src/templates/*`, rendered by `lib/render.tsx` |
| Clean, intuitive UI | ✅ | Design tokens in `app/(studio)/globals.css` |
| Responsive design | ✅ | App and all templates. Studio has a mobile Edit/Preview switcher. |
| Error handling | ✅ | `lib/errors.ts`, [table below](#error-handling) |
| Name & headline · About · Education · Experience & internships · Skills · Projects · Certifications & achievements · Contact & links | ✅ | All extracted and rendered |
| Missing info handled gracefully | ✅ | `visibility()` in `templates/shared.tsx`. Nothing is invented. |
| No database required | ✅ | `localStorage` + URL-fragment share links |
| No secrets committed | ✅ | `.env.example` only |
| Synthetic test resumes | ✅ | `public/samples/*.pdf` (`scripts/generate_samples.py`) |
| README: setup, stack, API config, screenshots, approach | ✅ | This document |

---

## Quick start

**Prerequisites:** Node.js ≥ 18.18 (tested on 22 LTS) and npm.

```bash
git clone https://github.com/Anmol-rocket/FOLIO.git
cd FOLIO
npm install
npm run dev
# → open http://localhost:3000
```

Click **Aarav** or **Priya** under *"No resume handy? Borrow one"* to run the whole pipeline without your own resume.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` · `npm start` | Production build and serve |
| `npm test` | Run 43 unit tests (parser, resume detection, grounding, every template, share links) |
| `npm run lint` | Type-check (`tsc --noEmit`) |
| `npm run parse -- resume.pdf [--rules]` | Parse a PDF from the terminal and print the JSON |
| `npm run examples` | Regenerate `docs/examples/*.html` for every template |
| `npm run samples` | Regenerate the synthetic PDFs (`pip install reportlab`) |

---

## Configuration (optional AI parsing)

Folio works **fully offline** with its deterministic parser, so no keys are needed. To add AI-assisted parsing for very unconventional resumes, create `.env.local`:

```bash
cp .env.example .env.local
```

```env
LLM_PROVIDER=auto              # auto | anthropic | openai | gemini | none
ANTHROPIC_API_KEY=             # or OPENAI_API_KEY / GEMINI_API_KEY
ANTHROPIC_MODEL=claude-sonnet-5-5
OPENAI_MODEL=gpt-4o-mini
GEMINI_MODEL=gemini-2.0-flash
MAX_UPLOAD_MB=5
```

When a key is present:

1. The extracted text and the PDF's embedded links are sent to the model with a strict "extract-only, JSON-only" prompt.
2. The response is validated with Zod.
3. **Grounding:** the name, email, phone and every URL must literally appear in the PDF. Anything else is replaced with the deterministic value or dropped.
4. Any section the model missed is filled from the rule-based result.
5. On timeout (45 s) or any failure, the rule-based result is used and the UI shows a notice.

`GET /api/health` reports which engine is active and never exposes keys.

---

## Architecture

### System overview

```mermaid
flowchart LR
  subgraph Browser["Browser (client)"]
    L["Landing page<br/>upload panel"] -->|"multipart PDF<br/>XHR + progress"| API
    S["Studio<br/>editor + live preview"]
    LS[("localStorage<br/>portfolio doc")]
    S <--> LS
    S --> R["renderPortfolioHtml()<br/>React → static HTML"]
    R --> IF["Sandboxed iframe<br/>desktop / tablet / phone"]
    R --> DL["Download<br/>single .html (fonts inlined)"]
    S --> SH["Share link<br/>/p#lz-compressed"]
    SH --> P["/p page<br/>decodes fragment"]
  end

  subgraph Server["Next.js server (Route Handlers)"]
    API["POST /api/parse"] --> V["Validate<br/>size · type · %PDF- magic"]
    V --> X["Extract (unpdf / pdf.js)<br/>lines · fonts · columns · links"]
    X --> RP["Rule-based parser<br/>sections → entries"]
    RP --> G{"LLM key<br/>configured?"}
    G -->|no| OUT["Profile JSON<br/>(Zod-validated)"]
    G -->|yes| LLM["LLM parse<br/>Anthropic / OpenAI / Gemini"]
    LLM --> GR["Grounding<br/>verify vs. source PDF"]
    GR --> OUT
    H["GET /api/health"]
  end

  OUT -->|"200 { profile, meta }"| LS
  L --> H
```

<sub>Static images: [`docs/architecture/system.png`](docs/architecture/system.png) · [`.svg`](docs/architecture/system.svg)</sub>

### Request lifecycle

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant UI as Upload panel
  participant API as /api/parse
  participant PDF as Extractor (pdf.js)
  participant P as Rule parser
  participant AI as LLM (optional)
  participant ST as Studio

  U->>UI: Drop resume.pdf
  UI->>UI: Client checks (type, size, empty)
  UI->>API: POST multipart (upload progress)
  API->>API: Validate bytes (%PDF-, ≤ 5 MB)
  API->>PDF: getDocumentProxy()
  PDF-->>API: Lines + font size/weight + columns + link annotations
  alt Scanned / encrypted / corrupt
    API-->>UI: 422 { error: NO_TEXT | ENCRYPTED_PDF | CORRUPT_PDF }
    UI-->>U: Friendly message + how to fix
  end
  API->>P: Segment sections, parse entries, contact, links
  opt API key present
    API->>AI: Resume text + embedded links
    AI-->>API: JSON profile
    API->>API: Ground emails / phones / URLs against PDF
  end
  API-->>UI: 200 { profile, meta }
  UI->>ST: Save to localStorage → open /studio
  ST-->>U: Live preview · 8 templates · edit · share · download
```

<sub>Static images: [`docs/architecture/pipeline.png`](docs/architecture/pipeline.png) · [`.svg`](docs/architecture/pipeline.svg)</sub>

### Key design decisions

| Decision | Why |
|---|---|
| **One renderer for preview, share and export** | `renderPortfolioHtml()` produces the exact HTML for the preview iframe and the download, so what you see is what you ship. |
| **Templates are JS-free** | Exports are tiny, fast, secure and hostable anywhere. All interaction is native HTML/CSS (`<details>`, `:hover`, scroll-driven animations). |
| **Scroll animations use `translate`/`scale`, not `opacity`** | Content is never invisible to screen readers, crawlers or contrast checkers mid-animation, and hover transforms still compose. |
| **URL-fragment sharing** | Meets the "no database" constraint. Fragments are never sent to servers, which keeps them private. The shared page intercepts in-page links (#about, #contact…) and scrolls instead, so the data in the fragment is never overwritten. |
| **Preview from a blob: URL, not `srcdoc`** | `srcdoc` documents resolve `#section` links against the parent page, which would load the app inside the preview. A blob document owns its URL, so every in-page link scrolls correctly. |
| **Rule-based first, AI optional** | Deterministic, free, offline and testable. AI adds coverage but is always verified against the source. |
| **Route groups with two root layouts** | `/p` renders only template CSS (no app styles leaking in), while the app uses Tailwind tokens. |

---

## How the resume parser works

```mermaid
flowchart TD
  A["pdf.js text items"] --> B["Group into visual lines<br/>(y-tolerance, x-gaps → segments)"]
  B --> C{"Vertical gutter<br/>found?"}
  C -->|yes| D["Split columns<br/>main column first"]
  C -->|no| E["Single column"]
  D --> F
  E --> F["Map link annotations → lines"]
  F --> G["Heading detection<br/>~150 synonyms + style signature"]
  G --> H["Header block<br/>name · headline · contact · links"]
  G --> I["Section blocks"]
  I --> J["Experience / Projects / Education<br/>entry grouping + bullet merging"]
  I --> K["Skills<br/>categories, paren-aware lists"]
  I --> L["Certifications · Achievements · Extras"]
  H & J & K & L --> M["Profile (Zod) + detection report"]
```

1. **Line reconstruction:** pdf.js items are grouped into lines by baseline, keeping **font size** and **boldness**. Large horizontal gaps split a line into *segments* (e.g. a right-aligned date).
2. **Column detection:** a gutter scan finds an x-position no text crosses, with real content on both sides. Sidebar and two-column resumes are then read one column at a time instead of interleaved.
3. **Hyperlinks:** link annotations are mapped to the lines they overlap, so a "GitHub" label yields the real URL.
4. **Headings:** around 150 synonyms ("Work History", "Academic Projects", "Honours & Awards", letter-spaced `E X P E R I E N C E`…). Unknown headings that share the **visual signature** of known ones become custom sections.
5. **Entries:** header lines followed by bullets, with wrapped bullets merged back. Header parts are classified with date-range, role, degree, institution, grade and location patterns. Date ranges are protected from splitting. Skill lists are split without breaking parentheses (`AWS (EC2, S3)` stays one item).
6. **Identity:** the name is the largest name-like text on page 1. The headline is the next non-contact line. The fallback headline is the latest role actually stated in the resume.

---

## API reference

### `POST /api/parse`
`multipart/form-data` with field `file` (PDF ≤ 5 MB, ≤ 10 pages).

```jsonc
// 200 OK
{
  "profile": {
    "name": "Aarav Mehta",
    "headline": "Full Stack Developer",
    "about": "Full stack developer and final-year …",
    "contact": { "email": "aarav.mehta@example.com", "phone": "+91 98765 43210", "location": "Jaipur, Rajasthan" },
    "links": [{ "kind": "github", "label": "GitHub", "url": "https://github.com/aarav-mehta-demo" }],
    "experience": [{ "role": "Software Engineering Intern", "company": "Finlytics Labs", "location": "Bengaluru, India (Remote)",
                     "startDate": "May 2025", "endDate": "Jul 2025", "type": "internship", "bullets": ["…"] }],
    "projects": [{ "name": "DevPulse", "description": "Engineering Analytics Dashboard", "tech": ["Next.js", "TypeScript"],
                   "link": "https://github.com/aarav-mehta-demo/devpulse", "bullets": ["…"], "date": "" }],
    "skills": [{ "category": "Languages", "items": ["TypeScript", "Python"] }],
    "education": [{ "institution": "Indian Institute of Information Technology", "degree": "B.Tech in Computer Science and Engineering",
                    "grade": "CGPA 8.7/10", "startDate": "Aug 2022", "endDate": "May 2026", "location": "Kota", "details": [] }],
    "certifications": [{ "title": "AWS Certified Cloud Practitioner", "issuer": "Amazon Web Services", "date": "2025", "link": "" }],
    "achievements": ["Winner, Smart Campus Hackathon 2024 …"],
    "extras": [{ "title": "Positions of Responsibility", "items": ["…"] }]
  },
  "meta": { "engine": "rules", "pages": 1, "durationMs": 180, "layout": "single-column", "warnings": [], "detected": { "experience": true } }
}
```

Errors: `{ "error": { "code": "NO_TEXT", "message": "…" } }` with an HTTP status.

### `GET /api/health`
```json
{ "ok": true, "engine": "rules", "provider": null, "maxUploadMb": 5 }
```

---

## Error handling

| Code | HTTP | Trigger | What the user sees |
|---|---|---|---|
| `INVALID_TYPE` | 415 | Not a PDF (extension, MIME **and** `%PDF-` magic bytes) | How to export a PDF from Word, Docs or Canva |
| `EMPTY_FILE` | 400 | 0-byte file | Re-export hint |
| `TOO_LARGE` | 413 | Over `MAX_UPLOAD_MB` (checked on client and server) | Actual size vs limit |
| `CORRUPT_PDF` | 422 | pdf.js can't open the file | Re-export hint |
| `ENCRYPTED_PDF` | 422 | Password-protected | Remove protection |
| `TOO_MANY_PAGES` | 422 | More than 10 pages | Upload a resume, not a report |
| `NO_TEXT` | 422 | Scanned or image-only PDF | Export a text-based PDF |
| `NOT_A_RESUME` | 422 | Fails the strict resume check (see below) | The exact reason, e.g. “This looks like an invoice, not a resume” |
| `PARSE_FAILED` | 500 | Unexpected error (logged server-side) | Retry |
| `NETWORK` | — | Connection lost | Retry |

Uploads are cancellable. If `localStorage` is blocked (private mode), the user is told why.

### Strict resume detection

Before any parsing or AI work, every PDF goes through a scoring gate (`src/lib/parser/detect.ts`):

| Signal | Effect |
|---|---|
| Email (+3), phone (+1), LinkedIn/GitHub link (+1), name (+1) | At least **one contact detail is required** |
| Core sections: Experience, Education, Skills, Projects (+2 each) | At least **two core sections are required** (or one plus dated entries and another section) |
| Other sections (+1 each, max 2), dated ranges (+1/+2) | Supporting evidence |
| Invoice/receipt, research-paper, cover-letter, book/report vocabulary (−4 each) | Vetoes weakly structured documents |
| Long-form prose (> 1,100 words per page) | Vetoed |

A document must reach a score of 9 and pass every requirement. Rejections explain *why* (e.g. “This looks like a research paper, not a resume.”), which is covered by `tests/detect.test.ts`.

---

## Performance & Lighthouse report

Measured with **Lighthouse 12.8** on a production build (`npm run build && npm start`), using simulated throttling. Full HTML reports are in [`docs/lighthouse/`](docs/lighthouse), and raw numbers are in [`summary.json`](docs/lighthouse/summary.json).

![Lighthouse: landing page (mobile)](docs/screenshots/lighthouse-app-landing-mobile.png)

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| App landing (desktop) | **100** | **100** | **100** | **100** | 0.6 s | 10 ms | 0 |
| App landing (mobile) | **95** | **100** | **100** | **100** | 2.4 s | 200 ms | 0 |
| Portfolio · Canvas (mobile) | **100** | **100** | **100** | **100** | 1.1 s | 0 ms | 0.002 |
| Portfolio · Midnight (mobile) | **100** | **100** | **100** | **100** | 1.5 s | 40 ms | 0 |
| Portfolio · Editorial (mobile) | **97** | **100** | **100** | **100** | 2.1 s | 30 ms | 0.01 |
| Portfolio · Bento (mobile) | **100** | **100** | **100** | **100** | 1.0 s | 10 ms | 0 |
| Portfolio · Swiss (mobile) | **100** | **100** | **100** | **100** | 1.1 s | 40 ms | 0 |
| Portfolio · Brutal (mobile) | **99** | **100** | **100** | **100** | 1.6 s | 20 ms | 0.019 |
| Portfolio · Studio (mobile) | **100** | **100** | **100** | **100** | 1.4 s | 30 ms | 0 |
| Portfolio · Ledger (mobile) | **98** | **100** | **100** | **100** | 1.9 s | 0 ms | 0 |

What made this possible:
- Template thumbnails on the landing page render **only when scrolled into view** (IntersectionObserver).
- Exported sites inline only the **latin subset** of each variable font, and ship no JS.
- Every accent colour in every template was checked against **WCAG AA contrast** for the text it sits behind or under.
- Scroll animations never change opacity, so content is always perceivable.

> The shared-link route `/p` is intentionally `noindex`. Its data lives in the URL fragment, so there is nothing meaningful to crawl. The **downloaded website** carries full title, description, Open Graph tags and a favicon.

---

## Screenshots

### Landing page

| Hero: hand-drawn scene + one-step uploader | Why Folio: illustrated story |
|---|---|
| ![](docs/screenshots/01-landing.png) | ![](docs/screenshots/12-story.png) |
| **Template gallery** | **How it works** |
| ![](docs/screenshots/02-templates.png) | ![](docs/screenshots/13-how-it-works.png) |
| **FAQ** | **Final call to action** |
| ![](docs/screenshots/14-faq.png) | ![](docs/screenshots/15-cta.png) |

### App

| Upload & processing | Studio |
|---|---|
| ![](docs/screenshots/03-processing.png) | ![](docs/screenshots/04-studio.png) |
| **Template switcher (Swiss)** | **Structured editor (Bento template)** |
| ![](docs/screenshots/05-studio-template-switcher.png) | ![](docs/screenshots/06-studio-editor.png) |
| **Parse report + phone preview** | **Share & export** |
| ![](docs/screenshots/07-studio-report-mobile.png) | ![](docs/screenshots/08-share-export.png) |
| **Strict resume check (an invoice is rejected)** | |
| ![](docs/screenshots/09-error-handling.png) | |

**Mobile**

| Landing | Studio | Swiss | Brutal | Studio | Ledger |
|---|---|---|---|---|---|
| ![](docs/screenshots/10-mobile-landing.png) | ![](docs/screenshots/11-mobile-studio.png) | ![](docs/screenshots/templates/swiss-mobile.jpg) | ![](docs/screenshots/templates/brutal-mobile.jpg) | ![](docs/screenshots/templates/studio-mobile.jpg) | ![](docs/screenshots/templates/ledger-mobile.jpg) |

---

## Project structure

```
src/
├─ app/
│  ├─ (studio)/              # app shell: landing page + /studio (Tailwind tokens)
│  ├─ (public)/p/            # shared portfolio page (template CSS only)
│  └─ api/
│     ├─ parse/route.ts      # POST /api/parse
│     └─ health/route.ts     # GET  /api/health
├─ components/
│  ├─ landing/               # upload panel, processing overlay, live template thumbnails
│  ├─ studio/                # studio shell, preview, design/content/report panels, share dialog
│  └─ ui/logo.tsx            # Folio by Work2Hire wordmark
├─ hooks/use-resume-upload.ts
├─ lib/
│  ├─ pdf/extract.ts         # pdf.js → lines, fonts, columns, links
│  ├─ parser/                # patterns.ts · sections.ts · entries.ts · index.ts
│  ├─ llm/                   # optional provider calls (fetch, no SDKs)
│  ├─ pipeline.ts            # validation → extraction → parse → grounding
│  ├─ render.tsx             # profile → static HTML document
│  ├─ share.ts · store.ts · export.ts · errors.ts · types.ts
└─ templates/                # canvas · midnight · editorial · bento · swiss · brutal · studio · ledger
public/
├─ samples/                  # synthetic resumes (fictional people)
└─ fonts/                    # self-hosted variable fonts (latin subsets)
docs/
├─ architecture/             # Mermaid sources + PNG/SVG renders
├─ lighthouse/               # full Lighthouse HTML reports + summary.json
├─ examples/                 # ready-made exported sites for all 8 templates
└─ screenshots/
tests/                       # Vitest: parser, grounding, templates, share links
scripts/                     # sample generator, CLI parser, example exporter
```

---

## Testing

```bash
npm test
```

There are **43 tests** across:
- **Parser:** names, headlines, contact, links, experience and dates, wrapped bullets, education grades, skill categories, projects and tech stacks, extras. It also checks that missing sections are never invented.
- **Patterns:** date ranges, part splitting, paren-aware lists, location detection.
- **Resume detection:** accepts real resumes and rejects invoices, research papers, cover letters, prose, and documents with no contact details or no sections.
- **LLM grounding:** hallucinated emails and links are dropped.
- **Templates:** each of the 8 renders a complete, script-free document, survives an empty profile and respects hidden sections.
- **Share links:** round-trip encode/decode and rejection of corrupted payloads.

Manual QA covered: both sample PDFs (single- and two-column), invalid, empty, encrypted, scanned and non-resume files, and the full end-to-end browser flow on desktop and mobile.

---

## Design system

The app UI implements the provided design-system analysis 1:1 as Tailwind v4 `@theme` tokens:

- **Colour:** `#0064E0` cobalt is reserved for commerce-style primary actions (Download). Black pills are used for marketing CTAs. The neutral ramp runs `ink-deep` → `stone`, with hairlines `#CED0D4` / `#DEE3E9`.
- **Type:** Optimistic VF isn't public, so the specified **Montserrat** fallback is used, with the documented scale (64/48/36/28/24/18/16/14/12) and negative tracking on body text.
- **Shape:** pill buttons (`rounded.full`), 16/24/32/40 px card radii, a flat elevation model with a single panel shadow.
- **Patterns:** promo banner, pill-tab nav, dual-CTA hero, icon feature row, FAQ accordion, dark promo strip, sticky purchase-style action bar.

---

## Privacy & security

- PDFs are processed **in memory** and never written to disk or stored.
- No database and no accounts. Portfolio data stays in the browser or inside a link the user chooses to share.
- The preview iframe is sandboxed (no scripts). Exported sites contain **no JavaScript**.
- API keys are read only from environment variables and never reach the client.
- All rendered text is escaped by React. URLs are normalised and checked against the source when AI is used.

---

## Deployment

The live demo runs on **Vercel** (zero config: import the GitHub repo, framework preset *Next.js*).
To enable AI parsing in production, add `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY` / `GEMINI_API_KEY`) under *Project → Settings → Environment Variables* and redeploy.
Any Node host works too: `npm run build && npm start`.

---

## Known limitations & roadmap

- Scanned/image-only PDFs are rejected with guidance. There is no OCR, by design.
- Highly graphic layouts (text in shapes, layout tables) may need a quick fix in the editor, or AI parsing enabled.
- Share links grow with resume length (typically 2–4 KB). For a short permanent URL, download and host the HTML.
- **Next:** profile photo upload, custom domains via one-click deploy, DOCX input, more languages.

---

<div align="center">

**Folio** by **Work2Hire** · built for the IIIT Kota × Work2Hire Full Stack Technical Assessment

[Live demo](https://folio-three-ivory-20.vercel.app/) · [Source](https://github.com/Anmol-rocket/FOLIO)

<sub>All sample resumes in `public/samples` are synthetic: people, companies and links are fictional.</sub>

</div>
