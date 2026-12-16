"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ChevronRight, Download, FileUp, LockKeyhole, ScanSearch, X } from "lucide-react";
import { useResumeUpload } from "@/hooks/use-resume-upload";
import { PREF_EVENT, getPreferredTemplate, loadDoc, setPreferredTemplate } from "@/lib/store";
import type { TemplateId } from "@/lib/types";
import { getTemplate } from "@/templates";
import { ProcessingOverlay } from "./processing-overlay";

export const SAMPLES = [
  { path: "/samples/aarav-mehta-resume.pdf", name: "Aarav Mehta", role: "Full Stack Developer", layout: "1 page · single column", initials: "AM" },
  { path: "/samples/priya-nair-resume.pdf", name: "Priya Nair", role: "Machine Learning Engineer", layout: "1 page · two columns", initials: "PN" },
];

/** Reassurance rows, styled like the design system's purchase-rail perks (line icon + bold line + detail). */
const PERKS = [
  { icon: LockKeyhole, title: "Private by design", body: "Processed in memory. Nothing is stored." },
  { icon: ScanSearch, title: "Only what’s in your resume", body: "Missing details are hidden, never invented." },
  { icon: Download, title: "Yours to keep", body: "Download a website you can host anywhere." },
];

/**
 * Hero: headline + dual CTA on the left, and an action panel on the right
 * modelled on the design system's buy-now rail. Every path is one action:
 * drop/choose a PDF → it builds; click a sample → it builds.
 */
export function HeroUpload() {
  const { state, upload, uploadSample, cancel, reset, maxMb, engine } = useResumeUpload();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [preferred, setPreferred] = useState<TemplateId | null>(null);
  const [existing, setExisting] = useState<string | null>(null);

  useEffect(() => {
    setPreferred(getPreferredTemplate());
    const doc = loadDoc();
    if (doc) setExisting(doc.profile.name || "your");
    const onPref = (e: Event) => setPreferred((e as CustomEvent<TemplateId | null>).detail);
    window.addEventListener(PREF_EVENT, onPref);
    return () => window.removeEventListener(PREF_EVENT, onPref);
  }, []);

  const start = (file: File | undefined) => {
    if (!file) return;
    reset();
    upload(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    start(e.dataTransfer.files?.[0]);
  };

  const openPicker = () => input.current?.click();

  return (
    <section id="upload" className="mx-auto grid max-w-[1280px] scroll-mt-20 grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pt-16">
      <div className="min-w-0">
        <p className="flex items-center gap-3 text-sm font-bold text-charcoal">
          <span className="rounded-full bg-warning px-2.5 py-1 text-xs font-bold text-ink-deep">New</span>
          8 animated portfolio templates
        </p>
        <h1 className="mt-6 text-[40px] font-medium leading-[1.1] tracking-[-1px] sm:text-[56px] lg:text-[64px] lg:leading-[1.08]">
          Your resume,
          <br />
          reborn as a <span className="text-primary">portfolio.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal">
          Upload a PDF and Folio reads it, organises every section and designs a responsive portfolio website. No forms,
          no copy-pasting, no sign-up.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={openPicker}>
            Upload your resume
          </button>
          <a className="btn-secondary" href="#templates">
            See templates
          </a>
        </div>
      </div>

      {/* Action panel */}
      <div
        className={`min-w-0 animate-rise rounded-xl border bg-canvas p-6 shadow-panel transition-colors [animation-delay:120ms] sm:p-8 ${
          drag ? "border-[#0143b5]" : "border-hairline-soft"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false);
        }}
        onDrop={onDrop}
      >
        {existing && (
          <Link
            href="/studio"
            className="-mx-2 -mt-2 mb-5 flex items-center justify-between gap-3 rounded-lg bg-soft px-4 py-3 text-sm transition hover:bg-hairline-soft sm:-mx-4 sm:-mt-4"
          >
            <span className="min-w-0">
              <span className="block font-bold text-ink-deep">Continue where you left off</span>
              <span className="block truncate text-steel">{existing === "your" ? "Your portfolio" : `${existing}’s portfolio`} is saved in this browser</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-ink-deep" />
          </Link>
        )}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-medium leading-tight sm:text-2xl">Create your portfolio</h2>
            <p className="mt-1 text-sm text-steel">Ready in about 10 seconds. Free, no account.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#1e7f3a] px-2.5 py-1 text-xs font-bold text-white">Free</span>
        </div>

        {preferred && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[rgba(10,19,23,0.12)] px-4 py-2.5 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-3 shrink-0 rounded-full" style={{ background: getTemplate(preferred).accents[0] }} aria-hidden="true" />
              <span className="truncate">
                Template: <b className="text-ink-deep">{getTemplate(preferred).name}</b>
              </span>
            </span>
            <button className="icon-btn size-8 shrink-0" onClick={() => setPreferredTemplate(null)} aria-label="Clear template choice">
              <X size={15} />
            </button>
          </div>
        )}

        {/* Drop zone (one action: choose or drop → builds) */}
        <div
          role="button"
          tabIndex={0}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          aria-label={`Upload a PDF resume, up to ${maxMb} MB`}
          className={`mt-5 flex cursor-pointer items-center gap-4 rounded-lg transition ${
            drag ? "border-2 border-[#0143b5] bg-[#0143b5]/[0.04] p-[19px]" : "border border-[rgba(10,19,23,0.12)] p-5 hover:border-ink-deep"
          }`}
        >
          <span className={`grid size-11 shrink-0 place-items-center rounded-lg ${drag ? "bg-[#0143b5] text-white" : "bg-soft text-ink-deep"}`}>
            <FileUp size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-ink-deep">
              {drag ? (
                "Drop to build your portfolio"
              ) : (
                <>
                  <span className="[@media(pointer:coarse)]:hidden">Drop your resume PDF here</span>
                  <span className="hidden [@media(pointer:coarse)]:inline">Choose your resume PDF</span>
                </>
              )}
            </span>
            <span className="block text-sm leading-snug text-steel">
              <span className="[@media(pointer:coarse)]:hidden">or click to browse · </span>up to {maxMb}&nbsp;MB · text-based PDF
            </span>
          </span>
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

        {state.phase === "error" && (
          <div role="alert" className="mt-4 flex gap-3 rounded-lg border border-critical-strong/40 bg-critical/5 p-4 animate-fade">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-critical" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-bold text-ink-deep">{state.error.title}</p>
              <p className="mt-0.5 text-charcoal">{state.error.message !== state.error.title ? state.error.message : state.error.hint}</p>
              {state.error.message !== state.error.title && <p className="mt-1 text-steel">{state.error.hint}</p>}
            </div>
            <button className="icon-btn -mr-2 -mt-2 size-8 shrink-0 bg-transparent" onClick={reset} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        )}

        <button onClick={openPicker} className="btn-buy mt-4 w-full">
          Upload resume (PDF) <ArrowRight size={16} />
        </button>

        <div className="my-5 flex items-center gap-3 text-xs font-bold text-steel">
          <span className="h-px flex-1 bg-hairline-soft" />
          or start with a sample resume
          <span className="h-px flex-1 bg-hairline-soft" />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
          {SAMPLES.map((s) => (
            <button
              key={s.path}
              type="button"
              onClick={() => {
                reset();
                uploadSample(s.path);
              }}
              aria-label={`Build a portfolio from the sample resume of ${s.name}, ${s.role}`}
              className="group flex w-full min-w-0 items-center gap-3 rounded-lg border border-[rgba(10,19,23,0.12)] px-3.5 py-3 text-left transition hover:border-ink-deep"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-deep text-xs font-bold text-white">{s.initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-ink-deep">{s.name}</span>
                <span className="block text-xs leading-snug text-steel">{s.role}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-steel transition group-hover:translate-x-0.5 group-hover:text-ink-deep" />
            </button>
          ))}
        </div>

        <ul className="mt-6 grid gap-4 border-t border-hairline-soft pt-6">
          {PERKS.map((p) => (
            <li key={p.title} className="flex items-start gap-4">
              <p.icon size={24} strokeWidth={1.5} className="shrink-0 text-ink-deep" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-bold text-ink-deep">{p.title}</span>
                <span className="block text-sm text-steel">{p.body}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-steel">
          Parsing: {engine === "ai" ? "AI-assisted, verified against your PDF" : "built-in parser, runs without AI"}
        </p>
      </div>

      {state.phase === "working" && (
        <ProcessingOverlay fileName={state.fileName} step={state.step} progress={state.progress} onCancel={cancel} />
      )}
    </section>
  );
}
