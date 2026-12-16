"use client";

import { Check, FileText, Loader2, X } from "lucide-react";
import { PROCESS_STEPS } from "@/hooks/use-resume-upload";

export function ProcessingOverlay({
  fileName,
  step,
  progress,
  onCancel,
}: {
  fileName: string;
  step: number;
  progress: number;
  onCancel: () => void;
}) {
  const pct = step === 0 ? progress * 0.2 : Math.min(100, 20 + step * 20);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-deep/40 p-4 backdrop-blur-sm animate-fade" role="dialog" aria-modal="true" aria-labelledby="processing-title">
      <div className="w-full max-w-md rounded-3xl bg-canvas p-8 shadow-float animate-rise">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-primary"><FileText size={20} /></span>
            <div className="min-w-0">
              <h2 id="processing-title" className="text-lg font-bold">Building your portfolio</h2>
              <p className="truncate text-sm text-steel">{fileName}</p>
            </div>
          </div>
          {step < 4 && (
            <button onClick={onCancel} className="icon-btn -mr-2 -mt-2" aria-label="Cancel upload"><X size={18} /></button>
          )}
        </div>

        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>

        <ol className="mt-6 grid gap-3">
          {PROCESS_STEPS.map((label, i) => {
            const done = i < step || step === 4;
            const active = i === step && step < 4;
            return (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full transition ${
                    done ? "bg-ink-deep text-white" : active ? "bg-primary text-white" : "bg-soft text-steel"
                  }`}
                >
                  {done ? <Check size={14} strokeWidth={3} /> : active ? <Loader2 size={14} className="animate-spin" /> : <span className="size-1.5 rounded-full bg-current" />}
                </span>
                <span className={done ? "text-ink" : active ? "font-bold text-ink-deep" : "text-steel"}>
                  {label}
                  {i === 0 && active && progress > 0 && progress < 100 ? ` · ${progress}%` : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
