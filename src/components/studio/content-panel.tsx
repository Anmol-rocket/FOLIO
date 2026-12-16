"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { classifyUrl } from "@/lib/parser/patterns";
import type { Profile, SectionKey } from "@/lib/types";
import { AddButton, Area, CommaField, EditorSection, EntryCard, Field, Grid2, LinesField, move } from "./fields";

interface Props {
  profile: Profile;
  hidden: SectionKey[];
  edit: (fn: (draft: Profile) => void) => void;
  toggleSection: (key: SectionKey) => void;
  onReset: () => void;
}

const dates = (a: string, b: string) => [a, b].filter(Boolean).join(" – ");

/** Full structured editor: fix anything the parser missed, reorder, hide or add entries. */
export function ContentPanel({ profile: p, hidden, edit, toggleSection, onReset }: Props) {
  const vis = (k: SectionKey) => !hidden.includes(k);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-hairline-soft bg-soft/60 px-5 py-3">
        <p className="text-xs text-steel">Changes save automatically in this browser.</p>
        <button onClick={onReset} className="btn-ghost btn-sm !text-xs"><RotateCcw size={13} /> Reset</button>
      </div>

      <EditorSection title="Profile" defaultOpen visible={vis("about")} onToggleVisible={() => toggleSection("about")}>
        <Field label="Full name" value={p.name} onChange={(v) => edit((d) => void (d.name = v))} placeholder="Your name" />
        <Field label="Headline" value={p.headline} onChange={(v) => edit((d) => void (d.headline = v))} placeholder="e.g. Full Stack Developer" />
        <Area label="About me" rows={5} value={p.about} onChange={(v) => edit((d) => void (d.about = v))} placeholder="A short summary (shown in the About section)" />
      </EditorSection>

      <EditorSection title="Contact & links" count={p.links.length} visible={vis("contact")} onToggleVisible={() => toggleSection("contact")}>
        <Field label="Email" type="email" value={p.contact.email} onChange={(v) => edit((d) => void (d.contact.email = v))} />
        <Grid2>
          <Field label="Phone" value={p.contact.phone} onChange={(v) => edit((d) => void (d.contact.phone = v))} />
          <Field label="Location" value={p.contact.location} onChange={(v) => edit((d) => void (d.contact.location = v))} />
        </Grid2>
        <p className="field-label !mb-0 mt-1">Profile links</p>
        {p.links.map((l, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className="input"
              value={l.url}
              aria-label={`${l.label} URL`}
              onChange={(e) =>
                edit((d) => {
                  const c = classifyUrl(e.target.value);
                  d.links[i] = { url: e.target.value, kind: c.kind, label: c.label };
                })
              }
            />
            <button className="icon-btn shrink-0 hover:text-critical" onClick={() => edit((d) => void d.links.splice(i, 1))} aria-label="Remove link">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <AddButton label="Add link" onClick={() => edit((d) => void d.links.push({ url: "", kind: "other", label: "" }))} />
      </EditorSection>

      <EditorSection title="Experience" count={p.experience.length} visible={vis("experience")} onToggleVisible={() => toggleSection("experience")}>
        {p.experience.map((e, i) => (
          <EntryCard
            key={i}
            title={e.role || e.company}
            subtitle={[e.company, dates(e.startDate, e.endDate)].filter(Boolean).join(" · ")}
            onRemove={() => edit((d) => void d.experience.splice(i, 1))}
            onUp={i > 0 ? () => edit((d) => move(d.experience, i, i - 1)) : undefined}
            onDown={i < p.experience.length - 1 ? () => edit((d) => move(d.experience, i, i + 1)) : undefined}
          >
            <Field label="Role" value={e.role} onChange={(v) => edit((d) => void (d.experience[i].role = v))} />
            <Grid2>
              <Field label="Company" value={e.company} onChange={(v) => edit((d) => void (d.experience[i].company = v))} />
              <Field label="Location" value={e.location} onChange={(v) => edit((d) => void (d.experience[i].location = v))} />
              <Field label="Start" value={e.startDate} onChange={(v) => edit((d) => void (d.experience[i].startDate = v))} placeholder="Jan 2024" />
              <Field label="End" value={e.endDate} onChange={(v) => edit((d) => void (d.experience[i].endDate = v))} placeholder="Present" />
            </Grid2>
            <label className="flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={e.type === "internship"}
                onChange={(ev) => edit((d) => void (d.experience[i].type = ev.target.checked ? "internship" : "work"))}
              />
              Internship
            </label>
            <LinesField label="Highlights" value={e.bullets} onChange={(v) => edit((d) => void (d.experience[i].bullets = v))} />
          </EntryCard>
        ))}
        <AddButton
          label="Add experience"
          onClick={() => edit((d) => void d.experience.push({ role: "", company: "", location: "", startDate: "", endDate: "", type: "work", bullets: [] }))}
        />
      </EditorSection>

      <EditorSection title="Projects" count={p.projects.length} visible={vis("projects")} onToggleVisible={() => toggleSection("projects")}>
        {p.projects.map((x, i) => (
          <EntryCard
            key={i}
            title={x.name}
            subtitle={x.description || x.tech.slice(0, 3).join(", ")}
            onRemove={() => edit((d) => void d.projects.splice(i, 1))}
            onUp={i > 0 ? () => edit((d) => move(d.projects, i, i - 1)) : undefined}
            onDown={i < p.projects.length - 1 ? () => edit((d) => move(d.projects, i, i + 1)) : undefined}
          >
            <Field label="Name" value={x.name} onChange={(v) => edit((d) => void (d.projects[i].name = v))} />
            <Field label="Short description" value={x.description} onChange={(v) => edit((d) => void (d.projects[i].description = v))} />
            <Grid2>
              <Field label="Link" value={x.link} onChange={(v) => edit((d) => void (d.projects[i].link = v))} placeholder="github.com/…" />
              <Field label="Date" value={x.date} onChange={(v) => edit((d) => void (d.projects[i].date = v))} />
            </Grid2>
            <CommaField label="Tech stack" value={x.tech} onChange={(v) => edit((d) => void (d.projects[i].tech = v))} />
            <LinesField label="Highlights" value={x.bullets} onChange={(v) => edit((d) => void (d.projects[i].bullets = v))} />
          </EntryCard>
        ))}
        <AddButton label="Add project" onClick={() => edit((d) => void d.projects.push({ name: "", description: "", bullets: [], tech: [], link: "", date: "" }))} />
      </EditorSection>

      <EditorSection title="Skills" count={p.skills.reduce((n, g) => n + g.items.length, 0)} visible={vis("skills")} onToggleVisible={() => toggleSection("skills")}>
        {p.skills.map((g, i) => (
          <EntryCard
            key={i}
            title={g.category || "Skills"}
            subtitle={g.items.filter((s) => s.trim()).slice(0, 4).join(", ")}
            onRemove={() => edit((d) => void d.skills.splice(i, 1))}
            onUp={i > 0 ? () => edit((d) => move(d.skills, i, i - 1)) : undefined}
            onDown={i < p.skills.length - 1 ? () => edit((d) => move(d.skills, i, i + 1)) : undefined}
          >
            <Field label="Category (optional)" value={g.category} onChange={(v) => edit((d) => void (d.skills[i].category = v))} placeholder="e.g. Languages" />
            <CommaField label="Skills" value={g.items} onChange={(v) => edit((d) => void (d.skills[i].items = v))} />
          </EntryCard>
        ))}
        <AddButton label="Add skill group" onClick={() => edit((d) => void d.skills.push({ category: "", items: [] }))} />
      </EditorSection>

      <EditorSection title="Education" count={p.education.length} visible={vis("education")} onToggleVisible={() => toggleSection("education")}>
        {p.education.map((e, i) => (
          <EntryCard
            key={i}
            title={e.institution || e.degree}
            subtitle={[e.degree, dates(e.startDate, e.endDate)].filter(Boolean).join(" · ")}
            onRemove={() => edit((d) => void d.education.splice(i, 1))}
            onUp={i > 0 ? () => edit((d) => move(d.education, i, i - 1)) : undefined}
            onDown={i < p.education.length - 1 ? () => edit((d) => move(d.education, i, i + 1)) : undefined}
          >
            <Field label="Institution" value={e.institution} onChange={(v) => edit((d) => void (d.education[i].institution = v))} />
            <Field label="Degree" value={e.degree} onChange={(v) => edit((d) => void (d.education[i].degree = v))} />
            <Grid2>
              <Field label="Start" value={e.startDate} onChange={(v) => edit((d) => void (d.education[i].startDate = v))} />
              <Field label="End" value={e.endDate} onChange={(v) => edit((d) => void (d.education[i].endDate = v))} />
              <Field label="Grade" value={e.grade} onChange={(v) => edit((d) => void (d.education[i].grade = v))} placeholder="CGPA 8.7/10" />
              <Field label="Location" value={e.location} onChange={(v) => edit((d) => void (d.education[i].location = v))} />
            </Grid2>
            <LinesField label="Details" value={e.details} onChange={(v) => edit((d) => void (d.education[i].details = v))} rows={2} />
          </EntryCard>
        ))}
        <AddButton
          label="Add education"
          onClick={() => edit((d) => void d.education.push({ institution: "", degree: "", location: "", startDate: "", endDate: "", grade: "", details: [] }))}
        />
      </EditorSection>

      <EditorSection title="Certifications" count={p.certifications.length} visible={vis("certifications")} onToggleVisible={() => toggleSection("certifications")}>
        {p.certifications.map((c, i) => (
          <EntryCard
            key={i}
            title={c.title}
            subtitle={[c.issuer, c.date].filter(Boolean).join(" · ")}
            onRemove={() => edit((d) => void d.certifications.splice(i, 1))}
          >
            <Field label="Title" value={c.title} onChange={(v) => edit((d) => void (d.certifications[i].title = v))} />
            <Grid2>
              <Field label="Issuer" value={c.issuer} onChange={(v) => edit((d) => void (d.certifications[i].issuer = v))} />
              <Field label="Date" value={c.date} onChange={(v) => edit((d) => void (d.certifications[i].date = v))} />
            </Grid2>
            <Field label="Credential link" value={c.link} onChange={(v) => edit((d) => void (d.certifications[i].link = v))} />
          </EntryCard>
        ))}
        <AddButton label="Add certification" onClick={() => edit((d) => void d.certifications.push({ title: "", issuer: "", date: "", link: "" }))} />
      </EditorSection>

      <EditorSection title="Achievements" count={p.achievements.filter(Boolean).length} visible={vis("achievements")} onToggleVisible={() => toggleSection("achievements")}>
        <LinesField label="Achievements" value={p.achievements} onChange={(v) => edit((d) => void (d.achievements = v))} />
      </EditorSection>

      <EditorSection title="More sections" count={p.extras.length} visible={vis("extras")} onToggleVisible={() => toggleSection("extras")}>
        {p.extras.map((x, i) => (
          <EntryCard key={i} title={x.title} subtitle={`${x.items.length} items`} onRemove={() => edit((d) => void d.extras.splice(i, 1))}>
            <Field label="Section title" value={x.title} onChange={(v) => edit((d) => void (d.extras[i].title = v))} />
            <LinesField label="Items" value={x.items} onChange={(v) => edit((d) => void (d.extras[i].items = v))} />
          </EntryCard>
        ))}
        <AddButton label="Add section" onClick={() => edit((d) => void d.extras.push({ title: "New section", items: [] }))} />
      </EditorSection>
    </div>
  );
}
