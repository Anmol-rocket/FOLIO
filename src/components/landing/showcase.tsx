import Image from "next/image";
import { ArrowRight, Copy, FileCode2, Gauge, Lock, ScanText, ShieldCheck, Smartphone } from "lucide-react";

/**
 * Reassurance strip — modelled on the design system's "why buy" row:
 * four short, concrete promises separated by hairlines (no icon-card grid).
 */
const PROMISES = [
  { icon: ScanText, title: "Reads your real resume", body: "Text, columns and hidden links straight from the PDF." },
  { icon: ShieldCheck, title: "Never invents details", body: "Missing sections are hidden, not made up." },
  { icon: Lock, title: "Private by default", body: "No account and no database. Data stays in your browser." },
  { icon: Gauge, title: "Fast & accessible", body: "Exports score 97–100 on Lighthouse." },
];

export function PromiseStrip() {
  return (
    <section aria-label="Why Folio" className="mx-auto max-w-[1280px] px-4 sm:px-8">
      <ul className="grid overflow-hidden rounded-xl border border-hairline-soft sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map((p, i) => (
          <li
            key={p.title}
            className={`flex gap-4 px-6 py-6 ${i > 0 ? "border-t border-hairline-soft sm:border-t-0" : ""} ${
              i % 2 === 1 ? "sm:border-l" : ""
            } ${i >= 2 ? "sm:border-t lg:border-t-0" : ""} ${i > 0 ? "lg:border-l" : ""} border-hairline-soft`}
          >
            <p.icon size={26} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink-deep" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold leading-snug text-ink-deep">{p.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-steel">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Feature showcase — product imagery is the surface: real screenshots of the
 * templates and studio sit inside 32px-rounded cards, with short copy and a
 * single action, like hardware merchandising cards.
 */
export function FeatureShowcase() {
  return (
    <section id="features" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pt-20 sm:px-8 lg:pt-28">
      <div className="max-w-2xl">
        <h2 className="text-[28px] font-medium leading-tight sm:text-4xl">Everything between “resume” and “hired.”</h2>
        <p className="mt-3 text-lg text-charcoal">One upload gives you a site to send recruiters, a link to share and a file you own.</p>
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-5">
        {/* A — templates, product-photo style */}
        <article className="group relative min-h-[400px] overflow-hidden rounded-3xl bg-[#e6ecf4] sm:min-h-[460px] lg:col-span-3">
          <div className="absolute inset-x-8 top-8 sm:inset-x-10 sm:top-10">
            <p className="text-sm font-bold text-charcoal">Templates</p>
            <h3 className="mt-2 text-[28px] font-medium leading-tight sm:text-4xl">Eight looks for every kind of role.</h3>
            <a href="#templates" className="btn-primary btn-sm mt-5">
              Browse templates <ArrowRight size={15} />
            </a>
          </div>
          <div className="absolute -bottom-6 left-8 right-[-12%] flex items-end gap-4 sm:left-10">
            {[
              { src: "/showcase/swiss.webp", alt: "Swiss template", cls: "w-[64%] translate-y-6 sm:w-[46%]" },
              { src: "/showcase/studio.webp", alt: "Studio template", cls: "w-[64%] sm:w-[46%]" },
              { src: "/showcase/editorial.webp", alt: "Editorial template", cls: "w-[64%] translate-y-10 sm:w-[46%]" },
            ].map((img) => (
              <div
                key={img.src}
                className={`${img.cls} shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_24px_48px_-24px_rgba(10,19,23,0.45)] ring-1 ring-black/5 transition duration-500 group-hover:-translate-y-2`}
              >
                <Image src={img.src} alt={img.alt} width={800} height={500} className="block h-auto w-full" />
              </div>
            ))}
          </div>
        </article>

        {/* B — live editing, dark promo card */}
        <article className="flex min-h-[460px] flex-col overflow-hidden rounded-3xl bg-ink-deep text-white lg:col-span-2">
          <div className="p-8 sm:p-10">
            <p className="text-sm font-bold text-white/70">Studio</p>
            <h3 className="mt-2 text-[28px] font-medium leading-tight text-white sm:text-4xl">Fix anything, see it instantly.</h3>
            <p className="mt-3 max-w-sm text-white/75">
              Edit any field, reorder entries or hide a section. Preview it on desktop, tablet and phone.
            </p>
          </div>
          <div className="relative ml-8 mt-auto h-[230px] overflow-hidden rounded-tl-xl ring-1 ring-white/15 sm:ml-10">
            <Image
              src="/showcase/studio-editor.webp"
              alt="The Folio studio editor with live preview"
              width={1200}
              height={750}
              className="absolute left-0 top-0 block h-auto w-[680px] max-w-none"
            />
          </div>
        </article>

        {/* C — share link, product-feature card with real UI */}
        <article className="flex flex-col rounded-3xl border border-hairline-soft bg-canvas p-8 sm:p-10 lg:col-span-2">
          <p className="text-sm font-bold text-steel">Share</p>
          <h3 className="mt-2 text-2xl font-medium leading-tight">A private link, without a database.</h3>
          <p className="mt-3 text-charcoal">The whole portfolio is packed into the link. Nothing is uploaded or stored.</p>
          <div className="mt-auto pt-8" aria-hidden="true">
            <div className="flex items-center gap-2 rounded-lg border border-hairline p-1.5 pl-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-charcoal">folio-three-ivory-20.vercel.app/p#N4IgbiBcCMA0IA…</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-4 py-2 text-xs font-bold text-white">
                <Copy size={13} /> Copy
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-steel">
              <Lock size={12} /> Data lives in the link fragment, never on a server
            </p>
          </div>
        </article>

        {/* D — export, product-feature card with real UI + phones */}
        <article className="relative overflow-hidden rounded-3xl border border-hairline-soft bg-canvas lg:col-span-3">
          <div className="grid h-full gap-6 sm:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col p-8 sm:p-10 sm:pr-0">
              <p className="text-sm font-bold text-steel">Export</p>
              <h3 className="mt-2 text-2xl font-medium leading-tight">A real website you own.</h3>
              <p className="mt-3 text-charcoal">One HTML file with fonts embedded and no JavaScript. It works on any host, even offline.</p>
              <div className="mt-auto pt-8" aria-hidden="true">
                <div className="flex items-center gap-3 rounded-lg bg-soft p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-white">
                    <FileCode2 size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink-deep">aarav-mehta-portfolio.html</span>
                    <span className="block text-xs text-steel">74 KB · ready for GitHub Pages, Netlify, Vercel</span>
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["No JavaScript", "Fonts embedded", "SEO tags"].map((t) => (
                    <span key={t} className="rounded-full border border-hairline px-3 py-1 text-xs font-bold text-ink">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative hidden min-h-[320px] bg-[#f3efe8] sm:block">
              <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 items-end gap-3">
                {[
                  { src: "/showcase/brutal-m.webp", alt: "Brutal template on a phone", cls: "translate-y-6" },
                  { src: "/showcase/ledger-m.webp", alt: "Ledger template on a phone", cls: "" },
                ].map((p) => (
                  <div key={p.src} className={`${p.cls} w-[132px] overflow-hidden rounded-[22px] border-[5px] border-ink-deep bg-white shadow-[0_24px_40px_-20px_rgba(10,19,23,0.5)]`}>
                    <Image src={p.src} alt={p.alt} width={300} height={600} className="block h-auto w-full" />
                  </div>
                ))}
              </div>
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink-deep">
                <Smartphone size={13} /> Responsive
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
