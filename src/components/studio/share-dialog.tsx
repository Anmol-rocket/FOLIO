"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, ExternalLink, FileJson, Lock, X } from "lucide-react";
import { cleanProfile } from "@/lib/render";
import { encodeShare } from "@/lib/share";
import type { PortfolioSettings, Profile } from "@/lib/types";

export function ShareDialog({
  profile,
  settings,
  onClose,
  onDownload,
  onDownloadJson,
}: {
  profile: Profile;
  settings: PortfolioSettings;
  onClose: () => void;
  onDownload: () => void;
  onDownloadJson: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const url = useMemo(() => `${window.location.origin}/p#${encodeShare(cleanProfile(profile), settings)}`, [profile, settings]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      inputRef.current?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink-deep/40 backdrop-blur-sm animate-fade sm:place-items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="share-title">
      <div className="w-full max-w-lg rounded-t-3xl bg-canvas p-6 shadow-float animate-rise sm:rounded-3xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="share-title" className="text-2xl font-medium">Publish your portfolio</h2>
            <p className="mt-1 text-sm text-steel">Share a live link or download the website to host anywhere.</p>
          </div>
          <button onClick={onClose} className="icon-btn -mr-2 -mt-1" aria-label="Close"><X size={18} /></button>
        </div>

        <div className="mt-6">
          <p className="field-label">Shareable link</p>
          <div className="flex gap-2">
            <input ref={inputRef} readOnly value={url} className="input font-mono !text-xs" onFocus={(e) => e.target.select()} aria-label="Shareable link" />
            <button onClick={copy} className="btn-primary btn-sm shrink-0">{copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy</>}</button>
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-steel">
            <Lock size={13} className="mt-0.5 shrink-0" /> The portfolio is compressed inside the link itself — nothing is uploaded or stored on a server.
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm mt-3">
            <ExternalLink size={15} /> Open live page
          </a>
        </div>

        <div className="mt-6 grid gap-3 border-t border-hairline-soft pt-6 sm:grid-cols-2">
          <button onClick={onDownload} className="flex items-start gap-3 rounded-xl border border-hairline-soft p-4 text-left transition hover:border-ink-deep">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white"><Download size={18} /></span>
            <span>
              <span className="block text-sm font-bold text-ink-deep">Website (.html)</span>
              <span className="block text-xs text-steel">Single file, fonts embedded, works offline</span>
            </span>
          </button>
          <button onClick={onDownloadJson} className="flex items-start gap-3 rounded-xl border border-hairline-soft p-4 text-left transition hover:border-ink-deep">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-ink-deep"><FileJson size={18} /></span>
            <span>
              <span className="block text-sm font-bold text-ink-deep">Profile data (.json)</span>
              <span className="block text-xs text-steel">Structured resume data for developers</span>
            </span>
          </button>
        </div>
        <p className="mt-4 text-xs text-steel">Tip: drop the HTML file into GitHub Pages, Netlify Drop or Vercel to get a free public URL.</p>
      </div>
    </div>
  );
}
