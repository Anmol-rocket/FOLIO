"use client";

import { AlertTriangle, CheckCircle2, CircleDashed, Clock, Cpu, FileText, Columns2 } from "lucide-react";
import type { ParseMeta, Profile } from "@/lib/types";

export function ReportPanel({ meta, profile }: { meta?: ParseMeta; profile: Profile }) {
  if (!meta) {
    return <p className="p-5 text-sm text-steel">No extraction report is available for this portfolio.</p>;
  }
  const rows: Array<{ label: string; ok: boolean; detail: string }> = [
    { label: "Name & headline", ok: meta.detected.name, detail: [profile.name, profile.headline].filter(Boolean).join(" · ") || "Not found" },
    { label: "About me", ok: meta.detected.about, detail: meta.detected.about ? `${profile.about.split(/\s+/).length} words` : "No summary in resume" },
    { label: "Experience", ok: meta.detected.experience, detail: count(profile.experience.length, "role") },
    { label: "Projects", ok: meta.detected.projects, detail: count(profile.projects.length, "project") },
    { label: "Skills", ok: meta.detected.skills, detail: count(profile.skills.reduce((n, g) => n + g.items.length, 0), "skill") },
    { label: "Education", ok: meta.detected.education, detail: count(profile.education.length, "entry", "entries") },
    { label: "Certifications", ok: meta.detected.certifications, detail: count(profile.certifications.length, "certification") },
    { label: "Achievements", ok: meta.detected.achievements, detail: count(profile.achievements.length, "item") },
    { label: "Other sections", ok: meta.detected.extras, detail: profile.extras.map((e) => e.title).join(", ") || "None" },
    { label: "Contact & links", ok: meta.detected.contact, detail: [profile.contact.email && "email", profile.contact.phone && "phone", profile.links.length && `${profile.links.length} links`].filter(Boolean).join(", ") || "None" },
  ];
  const found = rows.filter((r) => r.ok).length;

  return (
    <div className="grid gap-5 p-5">
      <div className="rounded-2xl bg-ink-deep p-5 text-white">
        <p className="text-sm text-white/70">Sections extracted</p>
        <p className="mt-1 text-4xl font-medium tracking-tight">
          {found}<span className="text-xl text-white/50"> / {rows.length}</span>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-white/80">
          <span className="flex items-center gap-1.5"><Cpu size={14} /> {meta.engine === "ai" ? "AI-assisted" : "Built-in parser"}</span>
          <span className="flex items-center gap-1.5"><Clock size={14} /> {(meta.durationMs / 1000).toFixed(2)}s</span>
          <span className="flex items-center gap-1.5"><FileText size={14} /> {meta.pages} page{meta.pages === 1 ? "" : "s"}</span>
          <span className="flex items-center gap-1.5"><Columns2 size={14} /> {meta.layout === "multi-column" ? "Multi-column" : "Single column"}</span>
        </div>
      </div>

      {meta.warnings.length > 0 && (
        <div className="grid gap-2">
          {meta.warnings.map((w) => (
            <p key={w} className="flex gap-2 rounded-xl border border-attention/40 bg-attention/10 p-3 text-sm text-ink">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-attention" /> {w}
            </p>
          ))}
        </div>
      )}

      <ul className="divide-y divide-hairline-soft rounded-xl border border-hairline-soft">
        {rows.map((r) => (
          <li key={r.label} className="flex items-start gap-3 p-3.5">
            {r.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" /> : <CircleDashed size={18} className="mt-0.5 shrink-0 text-steel" />}
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-deep">{r.label}</p>
              <p className="truncate text-xs text-steel">{r.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-steel">
        Sections not found in your resume are hidden automatically — Folio never invents content. Source: {meta.fileName}
      </p>
    </div>
  );
}

function count(n: number, one: string, many = `${one}s`) {
  return n ? `${n} ${n === 1 ? one : many}` : "Not in resume";
}
