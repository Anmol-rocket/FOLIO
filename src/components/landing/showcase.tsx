import Image from "next/image";
import { ArrowRight, Copy, FileCode2 } from "lucide-react";
import { Illustration } from "./hand";

/**
 * The "why Folio" story — alternating rows of hand-drawn illustrations and
 * short copy. No cards, no icon grids: just a person, a promise and a detail.
 */
export function Story() {
  return (
    <section id="features" className="mx-auto max-w-[1180px] scroll-mt-20 px-4 pt-16 sm:px-8 lg:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-hand text-[26px] text-primary">so, why Folio?</p>
        <h2 className="mt-2 text-[30px] font-medium leading-tight sm:text-[44px]">
          For people who’d rather be doing literally anything else than building a website.
        </h2>
      </div>

      <div className="mt-16 grid gap-20 lg:mt-24 lg:gap-28">
        <Row
          n="01"
          kicker="no more website builders"
          title="Skip the drag-and-drop marathon."
          image={<Illustration src="/illustrations/help-me.webp" alt="Someone at a laptop that says HELP ME" width={1047} height={885} blob={0} />}
        >
          <p>
            No templates to fill in, no forms to retype. Upload your resume once and every section lands where it belongs.
          </p>
          <p className="mt-4 text-sm text-steel">
            Experience · Internships · Projects · Skills · Education · Certifications · Achievements · Links
          </p>
        </Row>

        <Row
          n="02"
          kicker="it actually reads it"
          title="Reads your resume the way a recruiter would."
          flip
          image={<Illustration src="/illustrations/thinker.webp" alt="A thoughtful person with glasses resting their chin on their hand" width={634} height={799} blob={1} tint="bg-soft" className="mx-auto max-w-[400px]" />}
        >
          <p>
            Bold headings, two-column layouts, dates and even the links hiding behind “GitHub” are understood. Anything that
            isn’t in your resume simply doesn’t appear. Nothing is ever made up.
          </p>
        </Row>

        <Row
          n="03"
          kicker="eight looks"
          title="A look for every kind of person."
          image={<Illustration src="/illustrations/people.webp" alt="Nine hand-drawn portraits of different people" width={682} height={919} blob={2} tint="bg-transparent" className="mx-auto max-w-[420px]" />}
        >
          <p>
            Quiet and classic, loud and playful, or typeset like a printed CV. Switch between eight templates in a click and
            recolour them to taste.
          </p>
          <a href="#templates" className="mt-6 inline-flex items-center gap-2 font-bold text-ink-deep underline decoration-2 underline-offset-[6px] transition hover:text-primary">
            Browse the templates <ArrowRight size={16} />
          </a>
        </Row>

        <Row
          n="04"
          kicker="yours to keep"
          title="Share a link. Or take the whole website with you."
          flip
          image={<Illustration src="/illustrations/cool.webp" alt="A cheerful character in sunglasses pointing with both hands" width={424} height={415} blob={3} className="mx-auto max-w-[380px]" />}
        >
          <p>
            Send a private link that carries your whole portfolio, no account needed. Or download a single HTML file and
            host it anywhere, for free.
          </p>
          <div className="mt-6 grid max-w-md gap-3" aria-hidden="true">
            <div className="flex items-center gap-2 rounded-full bg-soft py-1.5 pl-4 pr-1.5">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-charcoal">folio…/p#N4IgbiBcCMA0IA</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-3.5 py-1.5 text-xs font-bold text-white">
                <Copy size={12} /> Copy
              </span>
            </div>
            <div className="flex items-center gap-3 px-1">
              <FileCode2 size={22} strokeWidth={1.5} className="shrink-0 text-primary" />
              <span className="text-sm">
                <b className="text-ink-deep">aarav-mehta-portfolio.html</b> <span className="text-steel">· 74 KB · works offline</span>
              </span>
            </div>
          </div>
        </Row>

        <Row
          n="05"
          kicker="fix anything"
          title="Change a word, see it instantly."
          image={
            <div className="wiggle relative mx-auto max-w-[560px] -rotate-1 overflow-hidden rounded-2xl ring-1 ring-black/10 shadow-[0_30px_60px_-30px_rgba(10,19,23,0.45)]">
              <Image src="/showcase/studio-editor.webp" alt="The Folio studio: editor on the left, live portfolio preview on the right" width={1200} height={750} className="h-auto w-full" />
            </div>
          }
        >
          <p>
            Edit any field, reorder entries or hide a section, and watch the preview update on desktop, tablet and phone.
            What you see is exactly what you download.
          </p>
        </Row>
      </div>
    </section>
  );
}

function Row({
  n,
  kicker,
  title,
  image,
  flip = false,
  children,
}: {
  n: string;
  kicker: string;
  title: string;
  image: React.ReactNode;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <article className="reveal grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={flip ? "md:order-2" : ""}>{image}</div>
      <div className={flip ? "md:order-1" : ""}>
        <p className="font-hand flex items-baseline gap-3 text-[24px] text-primary">
          <span className="text-[34px] leading-none text-ink-deep">{n}</span>
          {kicker}
        </p>
        <h3 className="mt-3 text-[28px] font-medium leading-[1.15] tracking-[-0.5px] sm:text-[36px]">{title}</h3>
        <div className="mt-4 text-[17px] leading-relaxed text-charcoal">{children}</div>
      </div>
    </article>
  );
}
