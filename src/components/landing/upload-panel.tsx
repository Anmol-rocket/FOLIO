"use client";

import { useRef, useState, type DragEvent } from "react";
import { AlertTriangle, FileUp, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { useResumeUpload } from "@/hooks/use-resume-upload";
import { ProcessingOverlay } from "./processing-overlay";

export const SAMPLES = [
  { path: "/samples/aarav-mehta-resume.pdf", name: "Aarav Mehta", role: "Full Stack Developer", layout: "Single column" },
  { path: "/samples/priya-nair-resume.pdf", name: "Priya Nair", role: "ML Engineer", layout: "Two-column sidebar" },
];

/** Hero: headline + dual CTA + the upload card. */
export function HeroUpload() {
  const { state, upload, uploadSample, cancel, reset, maxMb, engine } = useResumeUpload();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    upload(e.dataTransfer.files?.[0]);
  };

  return (
    <section id="upload" className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
      <div className="animate-rise">
        <span className="badge bg-soft text-charcoal">
          <Sparkles size={14} className="text-primary" /> Resume → portfolio in under 10 seconds
        </span>
        <h1 className="mt-6 text-[40px] font-medium leading-[1.1] tracking-[-1px] sm:text-[56px] lg:text-[64px] lg:leading-[1.08]">
          Your resume,
          <br />
          reborn as a <span className="text-primary">portfolio.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal">
          Upload a PDF and Folio reads it, organises every section and designs a responsive portfolio website — no forms, no
          copy-pasting, no sign-up.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => input.current?.click()}>
            <FileUp size={18} /> Upload your resume
          </button>
          <button className="btn-secondary" onClick={() => uploadSample(SAMPLES[0].path)}>
            Try a sample resume
          </button>
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-steel">
          <ShieldCheck size={16} className="text-success" /> No account, no database — your data stays in your browser.
        </p>
      </div>

      <div className="animate-rise [animation-delay:120ms]">
        <div className="rounded-3xl border border-hairline-soft bg-canvas p-3 shadow-panel">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload a PDF resume"
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
              drag ? "border-primary bg-primary/5" : "border-hairline bg-soft/60 hover:border-ink-deep"
            }`}
          >
            <span className={`grid size-16 place-items-center rounded-full bg-canvas shadow-panel transition group-hover:scale-105 ${drag ? "text-primary" : "text-ink-deep"}`}>
              <FileUp size={26} />
            </span>
            <p className="mt-5 text-lg font-bold text-ink-deep">{drag ? "Drop it here" : "Drop your resume here"}</p>
            <p className="mt-1 text-sm text-steel">
              or <span className="font-bold text-primary underline-offset-2 group-hover:underline">browse files</span> · PDF up to {maxMb} MB
            </p>
            <input
              ref={input}
              type="file"
              accept="application/pdf,.pdf"
              aria-label="Upload a PDF resume"
              className="sr-only"
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {state.phase === "error" && (
            <div role="alert" className="mt-3 flex gap-3 rounded-2xl border border-critical/25 bg-critical/5 p-4 animate-rise">
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-critical" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink-deep">{state.error.title}</p>
                <p className="mt-0.5 text-sm text-charcoal">{state.error.message !== state.error.title ? state.error.message : ""} {state.error.hint}</p>
              </div>
              <button onClick={reset} className="icon-btn shrink-0 bg-transparent" aria-label="Dismiss error"><RotateCcw size={16} /></button>
            </div>
          )}

          <div className="px-3 pb-2 pt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-steel">No resume handy? Try a synthetic sample</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.path}
                  onClick={() => uploadSample(s.path)}
                  className="flex items-center gap-3 rounded-xl border border-hairline-soft p-3 text-left transition hover:border-ink-deep"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-deep text-xs font-bold text-white">
                    {s.name.split(" ").map((w) => w[0]).join("")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink-deep">{s.name}</span>
                    <span className="block truncate text-xs text-steel">{s.role} · {s.layout}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-steel">
              Parsing engine: {engine === "ai" ? "AI-assisted (LLM) with grounded verification" : "Folio built-in parser (offline, deterministic)"}
            </p>
          </div>
        </div>
      </div>

      {state.phase === "working" && (
        <ProcessingOverlay fileName={state.fileName} step={state.step} progress={state.progress} onCancel={cancel} />
      )}
    </section>
  );
}
