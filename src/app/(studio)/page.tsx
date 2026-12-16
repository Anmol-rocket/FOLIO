import Link from "next/link";
import {
  ArrowRight,
  Braces,
  ChevronDown,
  FileSearch,
  FileUp,
  Globe,
  Layers,
  LayoutTemplate,
  Link2,
  PenLine,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { HeroUpload } from "@/components/landing/upload-panel";
import { TemplateThumb } from "@/components/landing/template-thumb";
import { Logo } from "@/components/ui/logo";
import { TEMPLATES } from "@/templates";

const FEATURES = [
  { icon: Zap, title: "Zero data entry", body: "Name, experience, projects, skills, education, certifications and links — extracted automatically." },
  { icon: LayoutTemplate, title: "8 designer templates", body: "From clean Canvas to loud Brutal and print-ready Ledger. Switch instantly, recolour with one click." },
  { icon: Link2, title: "Share without servers", body: "Get a private link that carries your whole portfolio — no account, no database." },
  { icon: Globe, title: "Export a real website", body: "Download one self-contained HTML file. Host it free on GitHub Pages, Netlify or Vercel." },
];

const STEPS = [
  { icon: FileUp, title: "Upload", body: "Drop a text-based PDF resume. We validate the file type, size and content instantly." },
  { icon: FileSearch, title: "Parse", body: "Text, font weight, layout columns and hidden hyperlinks are read from the PDF." },
  { icon: Braces, title: "Structure", body: "Sections are detected and organised into a clean profile. Missing sections are simply skipped." },
  { icon: PenLine, title: "Publish", body: "Pick a template, fine-tune anything in the live editor, then share or download." },
];

const FAQ = [
  {
    q: "What kind of resume works best?",
    a: "Any text-based PDF exported from Word, Google Docs, Canva, LaTeX or similar. Single-column and sidebar (two-column) layouts are both supported. Scanned images can't be read — you'll get a clear message if that happens.",
  },
  {
    q: "Is my resume stored anywhere?",
    a: "No. The PDF is processed in memory and discarded. Your portfolio lives only in your browser's local storage, and share links carry the data inside the link itself.",
  },
  {
    q: "What if something was parsed incorrectly?",
    a: "Open the Content tab in the studio to fix any field, hide sections or reset to the original extraction. Folio never invents information — empty sections are simply hidden.",
  },
  {
    q: "Can I put it on my own domain?",
    a: "Yes. Download the website — it's a single HTML file with fonts embedded and no external requests — and upload it to any static host, then point your domain at it.",
  },
  {
    q: "Does it use AI?",
    a: "Folio ships with a fast, deterministic parser that works offline. If the server is configured with an Anthropic, OpenAI or Gemini key, it adds AI-assisted parsing — every email, phone number and link the AI returns is verified against the original PDF.",
  },
];

export default function LandingPage() {
  return (
    <>
      <div className="bg-ink-deep px-4 py-3 text-center text-sm font-bold text-white">
        New: 8 animated portfolio templates, shareable links and one-click website export.{" "}
        <a href="#templates" className="underline underline-offset-4">See templates</a>
      </div>

      <header className="sticky top-0 z-40 border-b border-hairline-soft bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-4 px-4 sm:px-8">
          <Logo />
          <nav className="ml-auto hidden items-center gap-2 md:flex" aria-label="Main">
            <a className="pill-tab" href="#how">How it works</a>
            <a className="pill-tab" href="#templates">Templates</a>
            <a className="pill-tab" href="#faq">FAQ</a>
          </nav>
          <a href="#upload" className="btn-primary btn-sm ml-auto md:ml-2">Upload resume</a>
        </div>
      </header>

      <main>
        <HeroUpload />

        <section className="mx-auto max-w-[1280px] px-4 sm:px-8" aria-label="Features">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border border-hairline-soft px-6 py-8">
                <f.icon size={28} strokeWidth={1.6} className="text-ink-deep" />
                <h2 className="mt-5 text-lg font-bold">{f.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-steel">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="templates" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pt-20 sm:px-8 lg:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] font-medium leading-tight sm:text-4xl">Eight looks. One upload.</h2>
              <p className="mt-2 max-w-xl text-charcoal">Every template is responsive, gently animated on scroll and hides anything your resume doesn&rsquo;t include. Hover a card to preview it live.</p>
            </div>
            <a href="#upload" className="btn-ghost">Start with your resume <ArrowRight size={16} /></a>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.map((t) => (
              <article key={t.id} className="group overflow-hidden rounded-3xl border border-hairline-soft bg-canvas transition duration-300 hover:-translate-y-1 hover:border-hairline hover:shadow-float">
                <div className="border-b border-hairline-soft" style={{ background: t.swatch[0] }}>
                  <TemplateThumb id={t.id} />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{t.name}</h3>
                    <div className="flex -space-x-1.5">
                      {t.accents.slice(0, 4).map((c) => (
                        <span key={c} className="size-5 rounded-full border-2 border-canvas" style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-primary">{t.tagline}</p>
                  <p className="mt-2 text-sm leading-relaxed text-steel">{t.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pt-20 sm:px-8 lg:pt-28">
          <div className="rounded-3xl bg-soft p-8 sm:p-12 lg:p-16">
            <h2 className="text-[28px] font-light leading-tight sm:text-4xl">From PDF to published, automatically.</h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-full bg-canvas text-ink-deep shadow-panel"><s.icon size={22} /></span>
                    <span className="text-sm font-bold text-steel">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="mx-auto grid max-w-[1280px] scroll-mt-20 gap-10 px-4 pt-20 sm:px-8 lg:grid-cols-[1fr_2fr] lg:pt-28">
          <div>
            <h2 className="text-[28px] font-medium leading-tight sm:text-4xl">Questions, answered.</h2>
            <p className="mt-3 text-charcoal">Everything you need to know about how Folio handles your resume.</p>
          </div>
          <div className="grid gap-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-xl border border-hairline-soft p-6 open:bg-soft/50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink-deep [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown size={20} className="shrink-0 text-steel transition group-open:rotate-180" />
                </summary>
                <p className="pt-4 leading-relaxed text-charcoal">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-4 pt-20 sm:px-8 lg:pt-28">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-ink-deep p-10 text-white sm:p-16 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-[32px] font-medium leading-tight text-white sm:text-5xl">Ready when your resume is.</h2>
              <p className="mt-3 max-w-lg text-white/70">One upload. A portfolio you&rsquo;d be proud to send to any recruiter.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#upload" className="inline-flex items-center gap-2 rounded-full bg-white px-[30px] py-[14px] text-sm font-bold text-ink-deep transition hover:bg-soft">
                <FileUp size={18} /> Upload resume
              </a>
              <Link href="/studio" className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-7 py-3 text-sm font-bold text-white transition hover:border-white">
                <Layers size={18} /> Open studio
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t border-hairline-soft">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 py-12 text-sm text-steel sm:px-8 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <Logo />
            <span>Resume to portfolio, beautifully.</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#templates" className="hover:text-ink">Templates</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> No data stored on servers</span>
          </div>
        </div>
      </footer>
    </>
  );
}
