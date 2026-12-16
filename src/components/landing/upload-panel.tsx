"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Check, FileUp, X } from "lucide-react";
import { useResumeUpload } from "@/hooks/use-resume-upload";
import { PREF_EVENT, getPreferredTemplate, loadDoc, setPreferredTemplate } from "@/lib/store";
import type { TemplateId } from "@/lib/types";
import { getTemplate } from "@/templates";
import { Scribble, SketchArrow } from "./hand";
import { ProcessingOverlay } from "./processing-overlay";

export const SAMPLES = [
  { path: "/samples/aarav-mehta-resume.pdf", name: "Aarav", full: "Aarav Mehta", role: "developer", avatar: "/illustrations/avatar-aarav.webp" },
  { path: "/samples/priya-nair-resume.pdf", name: "Priya", full: "Priya Nair", role: "ML engineer", avatar: "/illustrations/avatar-priya.webp" },
];

/** Fired by other parts of the page ("Let's go" CTA) to open the file picker. */
export const OPEN_PICKER_EVENT = "folio:open-picker";

/**
 * Hero: a human headline, one pill-shaped uploader (drop or browse → builds
 * immediately), two illustrated sample people, and a hand-drawn scene.
 */
export function HeroUpload() {
  const { state, upload, uploadSample, cancel, reset, maxMb } = useResumeUpload();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [preferred, setPreferred] = useState<TemplateId | null>(null);
  const [existing, setExisting] = useState<string | null>(null);

  useEffect(() => {
    setPreferred(getPreferredTemplate());
    const doc = loadDoc();
    if (doc) setExisting(doc.profile.name || "your");
    const onPref = (e: Event) => setPreferred((e as CustomEvent<TemplateId | null>).detail);
    const onOpen = () => input.current?.click();
    window.addEventListener(PREF_EVENT, onPref);
    window.addEventListener(OPEN_PICKER_EVENT, onOpen);
    return () => {
      window.removeEventListener(PREF_EVENT, onPref);
      window.removeEventListener(OPEN_PICKER_EVENT, onOpen);
    };
  }, []);

  const start = (file: File | undefined) => {
    if (!file) return;
    reset();
    upload(file);
  };

  const openPicker = () => input.current?.click();

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    start(e.dataTransfer.files?.[0]);
  };

  return (
    <section id="upload" className="relative mx-auto grid max-w-[1280px] scroll-mt-20 grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-6 lg:pb-24 lg:pt-20">
      <div className="min-w-0">
        <p className="font-hand -rotate-2 whitespace-nowrap text-[23px] leading-none text-primary sm:text-[26px]">no forms. no fuss. just your PDF.</p>
        <h1 className="mt-5 text-[42px] font-medium leading-[1.06] tracking-[-1.2px] sm:text-[60px] lg:text-[68px]">
          Your resume,
          <br />
          but make it a{" "}
          <span className="relative inline-block whitespace-nowrap">
            website.
            <Scribble className="absolute -bottom-2 left-0 h-4 w-full text-primary sm:-bottom-3 sm:h-5" />
          </span>
        </h1>
        <p className="mt-7 max-w-[540px] text-lg leading-relaxed text-charcoal">
          Drop in a PDF. Folio reads every section, lays it out beautifully and hands you a portfolio you can share in a minute.
        </p>

        {/* Pill uploader */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false);
          }}
          onDrop={onDrop}
          className={`mt-9 flex max-w-[560px] items-center gap-3 rounded-full p-2 pl-5 transition ${
            drag ? "bg-[#0143b5]/[0.06] ring-2 ring-[#0143b5]" : "bg-soft ring-1 ring-transparent hover:ring-hairline"
          }`}
        >
          <FileUp size={22} strokeWidth={1.75} className={`shrink-0 ${drag ? "text-[#0143b5]" : "text-ink-deep"}`} aria-hidden="true" />
          <button type="button" onClick={openPicker} className="min-w-0 flex-1 py-2 text-left">
            <span className="block truncate text-[15px] font-bold text-ink-deep">
              {drag ? (
                "Let go to build your portfolio"
              ) : (
                <>
                  <span className="[@media(pointer:coarse)]:hidden">Drop your resume here</span>
                  <span className="hidden [@media(pointer:coarse)]:inline">Choose your resume</span>
                </>
              )}
            </span>
            <span className="block truncate text-xs text-steel"><span className="hidden sm:inline">PDF with selectable text · </span><span className="sm:hidden">PDF · </span>up to {maxMb}&nbsp;MB</span>
          </button>
          <button type="button" onClick={openPicker} className="btn-buy shrink-0 !px-5 sm:!px-7">
            <span className="hidden sm:inline">Upload PDF</span>
            <span className="sm:hidden">Upload</span>
            <ArrowRight size={16} />
          </button>
        </div>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          aria-label="Upload a PDF resume"
          className="sr-only"
          onChange={(e) => {
            start(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {state.phase === "error" && state.error.code === "NOT_A_RESUME" && (
          <NotAResumeNote
            fileName={state.fileName}
            reason={state.error.message !== state.error.title ? state.error.message : ""}
            onRetry={() => {
              reset();
              openPicker();
            }}
            onDismiss={reset}
          />
        )}

        {state.phase === "error" && state.error.code !== "NOT_A_RESUME" && (
          <div role="alert" className="mt-4 flex max-w-[560px] gap-3 border-l-4 border-critical bg-critical/5 py-3 pl-4 pr-2 animate-fade">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-critical" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-bold text-ink-deep">{state.error.title}</p>
              <p className="mt-0.5 text-charcoal">{state.error.message !== state.error.title ? state.error.message : state.error.hint}</p>
              {state.error.message !== state.error.title && <p className="mt-1 text-steel">{state.error.hint}</p>}
            </div>
            <button className="icon-btn size-8 shrink-0 bg-transparent" onClick={reset} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        )}

        {/* Samples as illustrated people */}
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-3 text-sm text-charcoal">
          {/* Label on its own line + role hidden on phones: keeps the wrap identical
              in every font, so nothing jumps when the web font swaps in (CLS). */}
          <span className="basis-full">No resume handy? Borrow one:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.path}
              type="button"
              onClick={() => {
                reset();
                uploadSample(s.path);
              }}
              aria-label={`Build a portfolio from ${s.full}'s sample resume (${s.role})`}
              className="group inline-flex items-center gap-2 rounded-full border border-hairline py-1 pl-1 pr-3.5 transition hover:border-ink-deep"
            >
              <span className="relative size-8 overflow-hidden rounded-full bg-blush">
                <Image src={s.avatar} alt="" width={64} height={64} className="ink-illustration size-full object-cover object-top" />
              </span>
              <span className="font-bold text-ink-deep">{s.name}</span>
              <span className="hidden text-steel sm:inline">{s.role}</span>
            </button>
          ))}
        </div>

        {(existing || preferred) && (
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {existing && (
              <Link href="/studio" className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline">
                Continue {existing === "your" ? "your" : `${existing}’s`} portfolio <ArrowRight size={14} />
              </Link>
            )}
            {preferred && (
              <span className="inline-flex items-center gap-2 text-charcoal">
                <span className="size-2.5 rounded-full" style={{ background: getTemplate(preferred).accents[0] }} aria-hidden="true" />
                Building with <b className="text-ink-deep">{getTemplate(preferred).name}</b>
                <button className="text-steel underline underline-offset-2 hover:text-ink-deep" onClick={() => setPreferredTemplate(null)}>
                  change
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hand-drawn scene */}
      <div className="relative mx-auto mb-10 w-full max-w-[460px] lg:mb-0 lg:max-w-none">
        <div className="absolute inset-x-[4%] bottom-[2%] top-[10%] -z-10 bg-blush" style={{ borderRadius: "58% 42% 55% 45% / 45% 55% 45% 55%" }} aria-hidden="true" />
        <Image
          src="/illustrations/desk.webp"
          alt="A person relaxing with a coffee while their laptop builds their portfolio"
          width={608}
          height={711}
          priority
          className="ink-illustration relative ml-auto mr-[4%] h-auto w-[74%]"
        />
        <p className="font-hand absolute left-0 top-[4%] max-w-[150px] -rotate-6 text-[22px] leading-tight text-ink-deep sm:text-[26px]">
          you, sipping coffee
          <SketchArrow className="ml-6 mt-1 h-10 w-14 text-ink-deep" />
        </p>
        <p className="font-hand absolute -bottom-14 right-[4%] max-w-[230px] -rotate-2 text-right text-[22px] leading-tight text-primary sm:text-[26px]">
          …while Folio does
          <br />
          the boring bit
        </p>
      </div>

      {state.phase === "working" && (
        <ProcessingOverlay fileName={state.fileName} step={state.step} progress={state.progress} onCancel={cancel} />
      )}
    </section>
  );
}

/**
 * Friendly, illustrated note shown when the strict resume check rejects a
 * file — names the file, says why, and shows what a resume needs to have.
 */
function NotAResumeNote({
  fileName,
  reason,
  onRetry,
  onDismiss,
}: {
  fileName?: string;
  reason: string;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  return (
    <div role="alert" className="relative mt-5 max-w-[560px] animate-fade rounded-3xl bg-blush/70 p-5 pr-4 sm:p-6">
      <button className="icon-btn absolute right-3 top-3 size-8 bg-transparent" onClick={onDismiss} aria-label="Dismiss">
        <X size={15} />
      </button>
      <div className="flex gap-4 sm:gap-5">
        <div className="relative shrink-0 self-start">
          <Image src="/avatars/doodle.webp" alt="" width={112} height={114} className="size-[84px] sm:size-[104px]" />
          <p className="font-hand absolute -bottom-3 left-1/2 w-max -translate-x-1/2 -rotate-6 text-[20px] leading-none text-primary">hmm…</p>
        </div>
        <div className="min-w-0 flex-1 pr-6 text-sm">
          <p className="text-base font-bold text-ink-deep">That doesn&rsquo;t look like a resume</p>
          {fileName && (
            <p className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-xs font-bold text-charcoal">
              <FileUp size={12} className="shrink-0" />
              <span className="truncate">{fileName}</span>
            </p>
          )}
          <p className="mt-2 leading-relaxed text-charcoal">
            {reason || "We read the whole file but couldn't find what a resume usually has."}
          </p>
        </div>
      </div>
      <div className="mt-5 border-t border-ink-deep/10 pt-4">
        <p className="font-hand text-[22px] leading-none text-ink-deep">a resume we can read has…</p>
        <ul className="mt-3 grid gap-x-5 gap-y-1.5 text-sm text-charcoal sm:grid-cols-2">
          {["Your name and email or phone", "Experience or projects", "Education or skills", "Selectable text (not a scan)"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check size={14} strokeWidth={2.5} className="shrink-0 text-ink-deep" />
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={onRetry} className="btn-buy !px-5 !py-2.5 text-sm">
            Choose another PDF
          </button>
          <span className="text-sm text-steel">or borrow a sample resume below</span>
        </div>
      </div>
    </div>
  );
}
