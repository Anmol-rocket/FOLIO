"use client";

import { Check } from "lucide-react";
import type { PortfolioSettings, TemplateId } from "@/lib/types";
import { TEMPLATES, getTemplate } from "@/templates";

export function DesignPanel({
  settings,
  onTemplate,
  onAccent,
}: {
  settings: PortfolioSettings;
  onTemplate: (id: TemplateId) => void;
  onAccent: (hex: string) => void;
}) {
  const current = getTemplate(settings.template);
  return (
    <div className="grid gap-8 p-5">
      <div>
        <h3 className="text-base font-bold">Template</h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {TEMPLATES.map((t) => {
            const active = t.id === settings.template;
            return (
              <button
                key={t.id}
                onClick={() => onTemplate(t.id)}
                aria-pressed={active}
                className={`overflow-hidden rounded-xl border text-left transition ${active ? "border-2 border-primary" : "border-hairline-soft hover:border-ink-deep"}`}
              >
                <div className="relative h-20 p-3" style={{ background: t.swatch[0] }}>
                  <div className="h-2.5 w-16 rounded-full" style={{ background: t.swatch[2] }} />
                  <div className="mt-2 h-2 w-10 rounded-full opacity-50" style={{ background: t.swatch[2] }} />
                  <div className="absolute bottom-3 left-3 right-3 flex gap-1.5">
                    <span className="h-5 flex-1 rounded-md" style={{ background: t.swatch[1], border: `1px solid ${t.swatch[2]}22` }} />
                    <span className="h-5 w-8 rounded-md" style={{ background: t.accents[0] }} />
                  </div>
                  {active && (
                    <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-primary text-white"><Check size={12} strokeWidth={3} /></span>
                  )}
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-bold text-ink-deep">{t.name}</p>
                  <p className="text-xs leading-snug text-steel">{t.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-steel">{current.description}</p>
      </div>

      <div>
        <h3 className="text-base font-bold">Accent colour</h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {current.accents.map((c) => (
            <button
              key={c}
              onClick={() => onAccent(c)}
              aria-label={`Accent ${c}`}
              aria-pressed={settings.accent.toLowerCase() === c}
              className={`size-8 rounded-full border-2 border-canvas transition ${settings.accent.toLowerCase() === c ? "ring-2 ring-ink-deep" : "ring-1 ring-hairline hover:scale-110"}`}
              style={{ background: c }}
            />
          ))}
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-hairline py-1 pl-1 pr-3 text-xs font-bold text-charcoal hover:border-ink-deep">
            <input type="color" value={settings.accent} onChange={(e) => onAccent(e.target.value)} className="size-6 cursor-pointer rounded-full border-0 bg-transparent p-0" aria-label="Custom accent colour" />
            Custom
          </label>
        </div>
      </div>

      <div className="rounded-xl bg-soft p-4 text-sm leading-relaxed text-charcoal">
        <p className="font-bold text-ink-deep">Tip</p>
        Use the eye icons in the <b>Content</b> tab to hide any section from your portfolio without deleting it.
      </div>
    </div>
  );
}
