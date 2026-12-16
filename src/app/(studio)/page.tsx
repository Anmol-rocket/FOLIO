import Image from "next/image";
import { ArrowRight, ChevronDown, LockKeyhole } from "lucide-react";
import { HeroUpload } from "@/components/landing/upload-panel";
import { Story } from "@/components/landing/showcase";
import { TemplateThumb } from "@/components/landing/template-thumb";
import { LetsGoButton, MobileMenu, UseTemplateButton } from "@/components/landing/landing-actions";
import { Logo } from "@/components/ui/logo";
import { TEMPLATES } from "@/templates";

const STEPS = [
  { title: "Drop your PDF", body: "Any text-based resume from Word, Google Docs, Canva or LaTeX. We check it really is a resume." },
  { title: "We read it", body: "Sections, dates, columns, bold headings and hidden links are pulled out. Nothing is invented." },
  { title: "Pick a look", body: "Eight templates, live preview on any device, and every field is editable if you want." },
  { title: "Share it", body: "Copy a private link or download a single-file website to host anywhere." },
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
            <a className="pill-tab" href="#features">Features</a>
            <a className="pill-tab" href="#templates">Templates</a>
            <a className="pill-tab" href="#how">How it works</a>
            <a className="pill-tab" href="#faq">FAQ</a>
          </nav>
          <div className="ml-auto md:hidden">
            <MobileMenu />
          </div>
        </div>
      </header>

      <main>
        <HeroUpload />

        <Story />

        <section id="templates" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pt-24 sm:px-8 lg:pt-36">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-hand text-[26px] text-primary">pick your vibe</p>
              <h2 className="mt-1 text-[30px] font-medium leading-tight sm:text-[44px]">Eight looks. One upload.</h2>
              <p className="mt-3 max-w-xl text-charcoal">
                Hover a template to scroll through it. Every one is responsive, gently animated and hides anything your
                resume doesn&rsquo;t include.
              </p>
            </div>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.map((t, i) => (
              <article key={t.id} className="group flex flex-col">
                <div
                  className={`overflow-hidden rounded-2xl ring-1 ring-black/10 transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_24px_48px_-24px_rgba(10,19,23,0.45)] ${
                    i % 2 ? "group-hover:rotate-1" : "group-hover:-rotate-1"
                  }`}
                  style={{ background: t.swatch[0] }}
                >
                  <TemplateThumb id={t.id} />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-bold">
                    {t.name}
                    {i === 0 && <span className="font-hand ml-2 text-[20px] font-normal text-primary">our favourite</span>}
                  </h3>
                  <span className="flex -space-x-1" aria-hidden="true">
                    {t.accents.slice(0, 4).map((c) => (
                      <span key={c} className="size-3.5 rounded-full ring-2 ring-canvas" style={{ background: c }} />
                    ))}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-steel">{t.description}</p>
                <div className="mt-auto">
                  <UseTemplateButton id={t.id} name={t.name} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-[1180px] scroll-mt-20 px-4 pt-24 sm:px-8 lg:pt-36">
          <p className="font-hand text-center text-[26px] text-primary">how it works</p>
          <h2 className="mt-1 text-center text-[30px] font-medium leading-tight sm:text-[44px]">Four steps. You only do the first one.</h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
            <svg className="absolute left-[12%] right-[12%] top-6 hidden h-6 w-[76%] text-hairline md:block" viewBox="0 0 600 24" fill="none" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 12c60-10 120 10 200 0s140-10 200 0 140 8 196-2" stroke="currentColor" strokeWidth="2" strokeDasharray="6 8" strokeLinecap="round" />
            </svg>
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative text-center">
                <span className={`font-hand relative mx-auto grid size-12 place-items-center rounded-full text-[28px] leading-none ${i === 0 ? "bg-primary text-white" : "bg-canvas text-ink-deep ring-1 ring-hairline"}`}>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mx-auto mt-1.5 max-w-[240px] text-sm leading-relaxed text-charcoal">{s.body}</p>
                {i === 0 && <p className="font-hand mt-2 -rotate-2 text-[20px] text-primary">← that&rsquo;s you</p>}
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="mx-auto grid max-w-[1180px] scroll-mt-20 items-start gap-12 px-4 pt-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:pt-36">
          <div className="lg:sticky lg:top-28">
            <p className="font-hand text-[26px] text-primary">good questions</p>
            <h2 className="mt-1 text-[30px] font-medium leading-tight sm:text-[44px]">Before you ask&hellip;</h2>
            <div className="relative mt-8 hidden max-w-[300px] lg:block">
              <div className="absolute inset-[8%] -z-10 bg-blush" style={{ borderRadius: "42% 58% 38% 62% / 55% 40% 60% 45%" }} aria-hidden="true" />
              <Image src="/illustrations/glasses.webp" alt="" width={682} height={981} className="ink-illustration wiggle h-auto w-full" />
            </div>
          </div>
          <div className="divide-y divide-hairline-soft border-y border-hairline-soft">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink-deep [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown size={20} className="shrink-0 text-steel transition group-open:rotate-180" />
                </summary>
                <p className="pt-3 leading-relaxed text-charcoal">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-24 bg-blush lg:mt-36">
          <div className="mx-auto grid max-w-[1180px] items-center gap-6 px-4 py-16 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:py-20">
            <Image
              src="/illustrations/lets-go.webp"
              alt="A doodle character in pixel sunglasses throwing up rock-on hands, captioned LET'S GOOOOO!"
              width={487}
              height={673}
              className="ink-illustration wiggle mx-auto h-auto w-[62%] max-w-[300px] md:w-full"
            />
            <div className="text-center md:text-left">
              <h2 className="text-[34px] font-medium leading-tight sm:text-[52px]">Ready when your resume is.</h2>
              <p className="mt-3 text-lg text-charcoal">One upload. A portfolio you&rsquo;d actually be proud to send.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                <LetsGoButton />
                <a href="#templates" className="btn-secondary">See templates</a>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 text-sm text-charcoal">
                <LockKeyhole size={16} strokeWidth={1.75} /> Free, no account, and nothing is stored on our servers.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline-soft">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 py-12 text-sm text-steel sm:px-8 md:flex-row md:items-center">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Logo />
            <span>Resume to portfolio, beautifully.</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#templates" className="hover:text-ink">Templates</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </div>
        </div>
      </footer>
    </>
  );
}
