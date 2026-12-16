"use client";

import { useRef, useState, type DragEvent } from "react";
import { AlertTriangle, ArrowRight, Check, FileText, Upload, X } from "lucide-react";
import { useResumeUpload } from "@/hooks/use-resume-upload";
import { ProcessingOverlay } from "./processing-overlay";

export const SAMPLES = [
  { path: "/samples/aarav-mehta-resume.pdf", name: "Aarav Mehta", role: "Full Stack Developer", layout: "Single-column PDF", initials: "AM" },
  { path: "/samples/priya-nair-resume.pdf", name: "Priya Nair", role: "Machine Learning Engineer", layout: "Two-column PDF", initials: "PN" },
];

type Choice = { kind: "file"; file: File } | { kind: "sample"; path: string } | null;

const formatSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`);

/**
 * Hero: headline + dual CTA on the left, and a "configurator" panel on the
 * right modelled on the design system's buy-now rail: selectable option cards,
 * one cobalt primary action and a short reassurance list.
 */
export function HeroUpload() {
  const { state, upload, uploadSample, cancel, reset, maxMb, engine } = useResumeUpload();
  const input = useRef<HTMLInputElement>(null);
  const autoStart = useRef(false);
  const [drag, setDrag] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);

  const pickFile = (file: File | undefined, start = false) => {
    if (!file) return;
    reset();
    setChoice({ kind: "file", file });
    if (start) upload(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const build = () => {
    if (choice?.kind === "file") upload(choice.file);
    else if (choice?.kind === "sample") uploadSample(choice.path);
  };

  const fileSelected = choice?.kind === "file";
  const ctaLabel = !choice
    ? "Choose a resume to continue"
    : choice.kind === "file"
      ? "Build my portfolio"
      : `Build ${SAMPLES.find((s) => s.path === choice.path)?.name.split(" ")[0]}’s portfolio`;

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
          <button
            className="btn-primary"
            onClick={() => {
              autoStart.current = true;
              input.current?.click();
            }}
          >
            Upload your resume
          </button>
          <a className="btn-secondary" href="#templates">
            See templates
          </a>
        </div>
      </div>

      {/* Configurator panel */}
      <div
        className="min-w-0 animate-rise rounded-xl border border-hairline-soft bg-canvas p-6 shadow-panel [animation-delay:120ms] sm:p-8"
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false);
        }}
        onDrop={onDrop}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-medium leading-tight sm:text-2xl">Create your portfolio</h2>
            <p className="mt-1 text-sm text-steel">Ready in about 10 seconds. Free, no account.</p>
          </div>
          <span className="rounded-full bg-[#1e7f3a] px-2.5 py-1 text-xs font-bold text-white">Free</span>
        </div>

        <fieldset className="mt-6 min-w-0">
          <legend className="mb-3 text-sm font-bold text-ink-deep">Your resume</legend>

          {/* Upload option */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              autoStart.current = false;
              input.current?.click();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                autoStart.current = false;
                input.current?.click();
              }
            }}
            aria-label={fileSelected ? `Selected ${choice.file.name}. Choose a different file` : `Upload a PDF resume, up to ${maxMb} MB`}
            className={`flex cursor-pointer items-center gap-4 rounded-lg bg-canvas transition ${
              drag
                ? "border-2 border-[#0143b5] bg-[#0143b5]/[0.04] p-[19px]"
                : fileSelected
                  ? "border-2 border-[#0143b5] p-[19px]"
                  : "border border-[rgba(10,19,23,0.12)] p-5 hover:border-ink-deep"
            }`}
          >
            <span className={`grid size-11 shrink-0 place-items-center rounded-lg ${fileSelected ? "bg-[#0143b5] text-white" : "bg-soft text-ink-deep"}`}>
              {fileSelected ? <FileText size={20} /> : <Upload size={20} />}
            </span>
            <span className="min-w-0 flex-1">
              {fileSelected ? (
                <>
                  <span className="block truncate text-[15px] font-bold text-ink-deep">{choice.file.name}</span>
                  <span className="block text-sm text-steel">{formatSize(choice.file.size)} · PDF selected</span>
                </>
              ) : (
                <>
                  <span className="block text-[15px] font-bold text-ink-deep">{drag ? "Drop to select this file" : "Upload a PDF"}</span>
                  <span className="block text-sm leading-snug text-steel">Drag it here or browse · up to {maxMb}&nbsp;MB</span>
                </>
              )}
            </span>
            {fileSelected ? (
              <button
                type="button"
                className="icon-btn size-9 shrink-0"
                aria-label="Remove selected file"
                onClick={(e) => {
                  e.stopPropagation();
                  setChoice(null);
                  reset();
                }}
              >
                <X size={16} />
              </button>
            ) : (
              <span className="hidden shrink-0 rounded-full border border-hairline px-4 py-2 text-sm font-bold text-ink sm:inline">Browse</span>
            )}
          </div>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Upload a PDF resume"
            className="sr-only"
            onChange={(e) => {
              pickFile(e.target.files?.[0], autoStart.current);
              autoStart.current = false;
              e.target.value = "";
            }}
          />

          <div className="my-4 flex items-center gap-3 text-xs font-bold text-steel">
            <span className="h-px flex-1 bg-hairline-soft" />
            or try a sample resume
            <span className="h-px flex-1 bg-hairline-soft" />
          </div>

          {/* Sample options (radio cards) */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Sample resumes">
            {SAMPLES.map((s) => {
              const selected = choice?.kind === "sample" && choice.path === s.path;
              return (
                <button
                  key={s.path}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    reset();
                    setChoice({ kind: "sample", path: s.path });
                  }}
                  className={`flex w-full min-w-0 items-center gap-3 rounded-lg text-left transition ${
                    selected ? "border-2 border-[#0143b5] px-[15px] py-[11px]" : "border border-[rgba(10,19,23,0.12)] px-4 py-3 hover:border-ink-deep"
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-deep text-xs font-bold text-white">{s.initials}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-ink-deep">{s.name}</span>
                    <span className="block text-xs leading-snug text-steel">{s.role}</span>
                    <span className="mt-0.5 block text-[11px] font-bold uppercase tracking-[0.04em] text-steel">{s.layout}</span>
                  </span>
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${selected ? "border-[#0143b5]" : "border-hairline"}`}
                    aria-hidden="true"
                  >
                    {selected && <span className="size-2.5 rounded-full bg-[#0143b5]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {state.phase === "error" && (
          <div role="alert" className="mt-4 flex gap-3 rounded-lg border border-critical-strong/40 bg-critical/5 p-4 animate-fade">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-critical" />
            <div className="min-w-0 text-sm">
              <p className="font-bold text-ink-deep">{state.error.title}</p>
              <p className="mt-0.5 text-charcoal">
                {state.error.message !== state.error.title ? `${state.error.message} ` : ""}
                {state.error.hint}
              </p>
            </div>
          </div>
        )}

        <button onClick={build} disabled={!choice} className="btn-buy mt-6 w-full disabled:!bg-disabled disabled:!opacity-100">
          {ctaLabel} {choice && <ArrowRight size={16} />}
        </button>

        <ul className="mt-6 grid gap-2.5 border-t border-hairline-soft pt-5 text-sm text-charcoal">
          {["No sign-up, nothing stored on our servers", "Only details from your resume, never invented", "Download a website you own and can host anywhere"].map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <Check size={16} strokeWidth={2.5} className="mt-0.5 shrink-0 text-success" />
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-steel">
          Parsing: {engine === "ai" ? "AI-assisted, verified against your PDF" : "built-in parser, runs without AI"}
        </p>
      </div>

      {state.phase === "working" && (
        <ProcessingOverlay fileName={state.fileName} step={state.step} progress={state.progress} onCancel={cancel} />
      )}
    </section>
  );
}
