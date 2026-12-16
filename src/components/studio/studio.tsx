"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Monitor,
  Palette,
  PenLine,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  Upload,
} from "lucide-react";
import { downloadJson, downloadWebsite } from "@/lib/export";
import { renderPortfolioHtml } from "@/lib/render";
import type { AvatarId } from "@/lib/avatars";
import { loadDoc, saveDoc, type StoredDoc } from "@/lib/store";
import type { Profile, SectionKey, TemplateId } from "@/lib/types";
import { TEMPLATES, getTemplate } from "@/templates";
import { Logo } from "@/components/ui/logo";
import { ContentPanel } from "./content-panel";
import { DesignPanel } from "./design-panel";
import { Preview, type Device } from "./preview";
import { ReportPanel } from "./report-panel";
import { ShareDialog } from "./share-dialog";

type Tab = "design" | "content" | "report";

export function Studio() {
  const router = useRouter();
  const [doc, setDoc] = useState<StoredDoc | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("design");
  const [device, setDevice] = useState<Device>("desktop");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("preview");
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setDoc(loadDoc());
    if (window.innerWidth < 768) setDevice("mobile");
    setLoaded(true);
  }, []);

  // Autosave (debounced)
  useEffect(() => {
    if (!doc) return;
    const t = setTimeout(() => saveDoc(doc), 300);
    return () => clearTimeout(t);
  }, [doc]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const edit = useCallback((fn: (draft: Profile) => void) => {
    setDoc((d) => {
      if (!d) return d;
      const profile = structuredClone(d.profile);
      fn(profile);
      return { ...d, profile };
    });
  }, []);

  const setTemplate = (id: TemplateId) =>
    setDoc((d) => (d ? { ...d, settings: { ...d.settings, template: id, accent: getTemplate(id).accents[0] } } : d));
  const setAccent = (accent: string) => setDoc((d) => (d ? { ...d, settings: { ...d.settings, accent } } : d));
  const setAvatar = (avatar: AvatarId | "none" | undefined) =>
    setDoc((d) => {
      if (!d) return d;
      const settings = { ...d.settings };
      if (avatar === undefined) delete settings.avatar;
      else settings.avatar = avatar;
      return { ...d, settings };
    });
  const toggleSection = (key: SectionKey) =>
    setDoc((d) => {
      if (!d) return d;
      const hidden = d.settings.hidden.includes(key) ? d.settings.hidden.filter((h) => h !== key) : [...d.settings.hidden, key];
      return { ...d, settings: { ...d.settings, hidden } };
    });
  const reset = () => {
    if (!doc || !window.confirm("Discard your edits and restore the data extracted from your resume?")) return;
    setDoc({ ...doc, profile: structuredClone(doc.original) });
    setToast("Restored the original extraction");
  };

  const deferred = useDeferredValue(doc);
  // Absolute font URLs: the preview document lives at a blob: URL, where "/fonts/…" can't resolve.
  const html = useMemo(
    () => (deferred ? renderPortfolioHtml(deferred.profile, deferred.settings, { fontBase: `${window.location.origin}/fonts/`, assetBase: `${window.location.origin}/avatars/` }) : ""),
    [deferred],
  );

  const onDownload = async () => {
    if (!doc) return;
    setBusy(true);
    try {
      const name = await downloadWebsite(doc.profile, doc.settings);
      setToast(`Downloaded ${name}`);
    } catch {
      setToast("Download failed — please try again");
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) {
    return (
      <div className="grid h-dvh place-items-center text-steel">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="grid min-h-dvh place-items-center bg-soft p-4">
        <div className="w-full max-w-md rounded-3xl bg-canvas p-10 text-center shadow-panel">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-soft text-ink-deep"><FileText /></span>
          <h1 className="mt-5 text-2xl font-medium">No portfolio yet</h1>
          <p className="mt-2 text-steel">Upload a resume to generate your portfolio. It will open here automatically.</p>
          <button onClick={() => router.push("/#upload")} className="btn-primary mt-6"><Upload size={18} /> Upload resume</button>
        </div>
      </div>
    );
  }

  const tpl = getTemplate(doc.settings.template);
  const tplIndex = TEMPLATES.findIndex((t) => t.id === tpl.id);
  const cycleTemplate = (dir: 1 | -1) => setTemplate(TEMPLATES[(tplIndex + dir + TEMPLATES.length) % TEMPLATES.length].id);

  return (
    <div className="flex h-dvh flex-col bg-soft">
      {/* Top bar */}
      <header className="z-30 flex h-16 shrink-0 items-center gap-3 border-b border-hairline-soft bg-canvas px-3 sm:px-5">
        <Link href="/" className="icon-btn hidden sm:inline-grid" aria-label="Back to home"><ArrowLeft size={18} /></Link>
        <Logo href="/" />
        <div className="ml-2 hidden min-w-0 items-center gap-2 xl:flex">
          <span className="truncate text-sm text-steel">{doc.meta?.fileName ?? "Portfolio"}</span>
          {doc.meta && (
            <span className="badge bg-success/10 text-success">
              {doc.meta.engine === "ai" ? <Sparkles size={12} /> : <CheckCircle2 size={12} />}
              {doc.meta.engine === "ai" ? "AI parsed" : "Parsed"}
            </span>
          )}
        </div>

        <div className="mx-auto hidden items-center gap-1 rounded-full border border-hairline p-1 lg:flex" role="group" aria-label="Template">
          <button className="icon-btn size-8" onClick={() => cycleTemplate(-1)} aria-label="Previous template"><ChevronLeft size={16} /></button>
          <button className="min-w-[150px] px-2 text-center" onClick={() => setTab("design")} title="Browse all templates">
            <span className="block text-sm font-bold text-ink-deep">{tpl.name}</span>
            <span className="block text-[11px] text-steel">{tplIndex + 1} of {TEMPLATES.length} · {tpl.tagline}</span>
          </button>
          <button className="icon-btn size-8" onClick={() => cycleTemplate(1)} aria-label="Next template"><ChevronRight size={16} /></button>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <div className="hidden items-center rounded-full bg-soft p-1 md:flex" role="group" aria-label="Preview device">
            {([
              ["desktop", Monitor],
              ["tablet", Tablet],
              ["mobile", Smartphone],
            ] as const).map(([d, Icon]) => (
              <button
                key={d}
                onClick={() => setDevice(d)}
                aria-pressed={device === d}
                aria-label={`${d} preview`}
                className={`grid size-8 place-items-center rounded-full transition ${device === d ? "bg-canvas text-ink-deep shadow-panel" : "text-steel hover:text-ink-deep"}`}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
          <button onClick={() => setShare(true)} className="btn-ghost btn-sm" aria-label="Share or publish"><Share2 size={16} /> <span className="hidden sm:inline">Share</span></button>
          <button onClick={onDownload} disabled={busy} className="btn-buy btn-sm" aria-label="Download website">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Side panel */}
        <aside
          className={`${mobileView === "edit" ? "flex" : "hidden"} w-full shrink-0 flex-col border-r border-hairline-soft bg-canvas lg:flex lg:w-[400px]`}
          aria-label="Editor"
        >
          <div className="flex gap-1.5 border-b border-hairline-soft p-3" role="tablist">
            {([
              ["design", "Design", Palette],
              ["content", "Content", PenLine],
              ["report", "Report", FileText],
            ] as const).map(([id, label, Icon]) => (
              <button key={id} role="tab" aria-selected={tab === id} className="pill-tab flex-1 justify-center" data-active={tab === id} onClick={() => setTab(id)}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto pb-24 lg:pb-6">
            {tab === "design" && <DesignPanel settings={doc.settings} onTemplate={setTemplate} onAccent={setAccent} onAvatar={setAvatar} />}
            {tab === "content" && (
              <ContentPanel profile={doc.profile} hidden={doc.settings.hidden} edit={edit} toggleSection={toggleSection} onReset={reset} />
            )}
            {tab === "report" && <ReportPanel meta={doc.meta} profile={doc.profile} />}
            <div className="px-5 pt-2">
              <Link href="/#upload" className="btn-ghost btn-sm w-full"><Upload size={15} /> Upload a different resume</Link>
            </div>
          </div>
        </aside>

        {/* Preview */}
        <main className={`${mobileView === "preview" ? "flex" : "hidden"} min-w-0 flex-1 flex-col lg:flex`}>
          {/* Phone: quick template switcher */}
          <div className="scrollbar-none flex shrink-0 gap-2 overflow-x-auto border-b border-hairline-soft bg-canvas px-3 py-2.5 lg:hidden" role="group" aria-label="Template">
            {TEMPLATES.map((t) => (
              <button key={t.id} className="pill-tab shrink-0 !py-1.5" data-active={t.id === doc.settings.template} onClick={() => setTemplate(t.id)}>
                <span className="size-2.5 rounded-full" style={{ background: t.accents[0] }} aria-hidden="true" />
                {t.name}
              </button>
            ))}
          </div>
          <div className="hidden items-center justify-between gap-3 px-5 pb-0 pt-3 text-xs text-steel lg:flex">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: doc.settings.accent }} />
              {tpl.name} · {device[0].toUpperCase() + device.slice(1)} preview
            </span>
            <span>Exactly what you&rsquo;ll download</span>
          </div>
          <div className="min-h-0 flex-1 pb-[68px] sm:p-5 sm:pb-20 lg:pb-5">
            <div className="h-full overflow-hidden bg-[#e4e8ed] sm:rounded-2xl">
              <Preview html={html} device={device} />
            </div>
          </div>
        </main>
      </div>

      {/* Mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-hairline-soft bg-canvas p-3 shadow-panel lg:hidden">
        <div className="flex flex-1 rounded-full bg-soft p-1">
          {(["edit", "preview"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setMobileView(v)}
              className={`flex-1 rounded-full py-2 text-sm font-bold capitalize transition ${mobileView === v ? "bg-canvas text-ink-deep shadow-panel" : "text-steel"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {share && (
        <ShareDialog
          profile={doc.profile}
          settings={doc.settings}
          onClose={() => setShare(false)}
          onDownload={onDownload}
          onDownloadJson={() => setToast(`Downloaded ${downloadJson(doc.profile)}`)}
        />
      )}

      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink-deep px-5 py-3 text-sm font-bold text-white shadow-float animate-rise lg:bottom-8">
          {toast}
        </div>
      )}
    </div>
  );
}
