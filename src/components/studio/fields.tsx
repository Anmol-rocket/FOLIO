"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Plus, Trash2 } from "lucide-react";

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} type={type} className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Area({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  help,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  help?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <textarea id={id} rows={rows} className="input resize-y" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {help && <p className="mt-1 text-xs text-steel">{help}</p>}
    </div>
  );
}

/** One item per line ⇄ string[] (empty lines are kept while typing, dropped on render). */
export function LinesField(props: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; rows?: number }) {
  return (
    <Area
      label={props.label}
      rows={props.rows ?? Math.min(8, Math.max(3, props.value.length + 1))}
      value={props.value.join("\n")}
      onChange={(v) => props.onChange(v.split("\n"))}
      placeholder={props.placeholder}
      help="One item per line"
    />
  );
}

/** Comma separated ⇄ string[] */
export function CommaField(props: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <Area
      label={props.label}
      rows={2}
      value={props.value.join(",")}
      onChange={(v) => props.onChange(v.split(","))}
      placeholder={props.placeholder}
      help="Separate with commas"
    />
  );
}

export function Grid2({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

/** Collapsible editor section with a show/hide-on-portfolio toggle. */
export function EditorSection({
  title,
  count,
  visible,
  onToggleVisible,
  defaultOpen = false,
  children,
}: {
  title: string;
  count?: number;
  visible?: boolean;
  onToggleVisible?: () => void;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-hairline-soft">
      <div className="flex items-center gap-2 px-5 py-4">
        <button onClick={() => setOpen((o) => !o)} className="flex flex-1 items-center gap-2 text-left" aria-expanded={open}>
          <ChevronDown size={18} className={`text-steel transition ${open ? "" : "-rotate-90"}`} />
          <span className={`font-bold ${visible === false ? "text-steel line-through" : "text-ink-deep"}`}>{title}</span>
          {count !== undefined && <span className="badge bg-soft text-steel">{count}</span>}
        </button>
        {onToggleVisible && (
          <button
            onClick={onToggleVisible}
            className="icon-btn size-9"
            aria-label={visible ? `Hide ${title} on portfolio` : `Show ${title} on portfolio`}
            title={visible ? "Shown on portfolio" : "Hidden from portfolio"}
          >
            {visible ? <Eye size={17} /> : <EyeOff size={17} className="text-steel" />}
          </button>
        )}
      </div>
      {open && <div className="grid gap-3 px-5 pb-5 animate-fade">{children}</div>}
    </section>
  );
}

/** Card wrapping one list entry (experience, project…) with reorder/delete. */
export function EntryCard({
  title,
  subtitle,
  onRemove,
  onUp,
  onDown,
  children,
}: {
  title: string;
  subtitle?: string;
  onRemove: () => void;
  onUp?: () => void;
  onDown?: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-hairline-soft bg-canvas">
      <div className="flex items-center gap-1 py-2 pl-4 pr-2">
        <button onClick={() => setOpen((o) => !o)} className="min-w-0 flex-1 py-1 text-left" aria-expanded={open}>
          <span className="block truncate text-sm font-bold text-ink-deep">{title || "Untitled"}</span>
          {subtitle && <span className="block truncate text-xs text-steel">{subtitle}</span>}
        </button>
        {onUp && <button className="icon-btn size-8" onClick={onUp} aria-label="Move up"><ArrowUp size={15} /></button>}
        {onDown && <button className="icon-btn size-8" onClick={onDown} aria-label="Move down"><ArrowDown size={15} /></button>}
        <button className="icon-btn size-8 hover:text-critical" onClick={onRemove} aria-label="Delete entry"><Trash2 size={15} /></button>
      </div>
      {open && <div className="grid gap-3 border-t border-hairline-soft p-4 animate-fade">{children}</div>}
    </div>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-hairline py-3 text-sm font-bold text-charcoal transition hover:border-ink-deep hover:text-ink-deep">
      <Plus size={16} /> {label}
    </button>
  );
}

export function move<T>(arr: T[], from: number, to: number): void {
  if (to < 0 || to >= arr.length) return;
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item);
}
