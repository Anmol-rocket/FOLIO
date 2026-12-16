import {
  BASE_CSS,
  ProgressBar,
  aboutParagraphs,
  dateRange,
  displayUrl,
  ext,
  motionCss,
  telHref,
  visibility,
  Avatar,
  highlights,
  keyFacts,
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * SWISS — International Typographic Style. A strict 12-column grid, oversized
 * grotesk type, numbered sections and table-like rows that flood with the
 * accent colour on hover.
 */
export function SwissTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const facts = keyFacts(p, v, 3, h);
  const [first, ...rest] = (p.name || "Portfolio").split(/\s+/);
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  return (
    <div className="s-root">
      <ProgressBar />
      <header className="s-top s-grid">
        <a href="#top" className="s-top-name">{p.name || "Portfolio"}</a>
        <div className="s-top-col">
          {p.contact.location && <span>{p.contact.location}</span>}
          {p.headline && <span>{p.headline}</span>}
        </div>
        <div className="s-top-col">
          {p.contact.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
          {p.contact.phone && <a href={telHref(p.contact.phone)}>{p.contact.phone}</a>}
        </div>
        <div className="s-top-col">
          {p.links.slice(0, 3).map((l) => <a key={l.url} href={l.url} {...ext}>{l.label} ↗</a>)}
        </div>
      </header>

      <main id="top">
        <section className="s-hero s-grid">
          <h1 className="s-name rise">
            <span>{first}</span>
            {rest.length > 0 && <span>{rest.join(" ")}</span>}
          </h1>
          {avatar ? (
            <figure className={`s-poster s-poster-${avatar.shape} rise rise-2`}>
              <Avatar a={avatar} className="s-poster-img" />
            </figure>
          ) : (
            <div className="s-block rise rise-2" aria-hidden="true" />
          )}
          {p.headline && <p className="s-headline rise rise-3">{p.headline}</p>}
          {(status || facts.length > 0) && (
            <dl className="s-data rise rise-4">
              {status && (
                <div className="s-data-wide">
                  <dt>{status.lead}</dt>
                  <dd>{[status.role, status.company].filter(Boolean).join(", ")}</dd>
                </div>
              )}
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd className="s-data-num">{/^\d$/.test(f.value) ? `0${f.value}` : f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {v.about && (
          <section id="about" className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Profile</h2>
            <div className="s-body s-about">{aboutParagraphs(p.about).map((t, i) => <p key={i}>{t}</p>)}</div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Experience</h2>
            <div className="s-body">
              {p.experience.map((e, i) => (
                <article key={i} className="s-row">
                  <div className="s-row-head">
                    <span className="s-when">{dateRange(e.startDate, e.endDate)}</span>
                    <h3 className="s-h3">{e.role || e.company}</h3>
                    <span className="s-org">{[e.role ? e.company : "", e.location].filter(Boolean).join(", ")}</span>
                  </div>
                  {e.bullets.length > 0 && <ul className="s-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Projects</h2>
            <div className="s-body s-projects">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <article key={i} className="s-project">
                  <span className="s-pnum">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="s-ptitle">
                      {x.link ? <a href={x.link} {...ext}>{x.name}<span className="s-arrow" aria-hidden="true">→</span></a> : x.name}
                    </h3>
                    {x.description && <p className="s-pdesc">{x.description}</p>}
                    {x.bullets.length > 0 && <ul className="s-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                    {x.tech.length > 0 && <p className="s-tech">{x.tech.join(" — ")}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && (
          <section id="skills" className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Skills</h2>
            <div className="s-body s-cols">
              {p.skills.map((g, i) => (
                <div key={i}>
                  <h3 className="s-colhead">{g.category || "Toolkit"}</h3>
                  <ul className="s-plain">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Education</h2>
            <div className="s-body">
              {p.education.map((e, i) => (
                <article key={i} className="s-row">
                  <div className="s-row-head">
                    <span className="s-when">{dateRange(e.startDate, e.endDate)}</span>
                    <h3 className="s-h3">{e.institution || e.degree}</h3>
                    <span className="s-org">{[e.institution ? e.degree : "", e.grade].filter(Boolean).join(", ")}</span>
                  </div>
                  {e.details.length > 0 && <ul className="s-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {(v.certifications || v.achievements || v.extras) && (
          <section className="s-section s-grid">
            <h2 className="s-label"><b>{idx()}</b>Notes</h2>
            <div className="s-body s-cols">
              {v.certifications && (
                <div>
                  <h3 className="s-colhead">Certifications</h3>
                  <ul className="s-plain">
                    {p.certifications.map((c, i) => (
                      <li key={i}>
                        {c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}
                        {(c.issuer || c.date) && <small>{[c.issuer, c.date].filter(Boolean).join(", ")}</small>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {v.achievements && (
                <div>
                  <h3 className="s-colhead">Achievements</h3>
                  <ul className="s-plain">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </div>
              )}
              {v.extras &&
                p.extras.map((x, i) => (
                  <div key={i}>
                    <h3 className="s-colhead">{x.title}</h3>
                    <ul className="s-plain">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                  </div>
                ))}
            </div>
          </section>
        )}

        {v.contact && (
          <section id="contact" className="s-contact">
            <p className="s-contact-label">Contact</p>
            {p.contact.email && <a className="s-contact-mail" href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
            <div className="s-contact-links">
              {p.contact.phone && <a href={telHref(p.contact.phone)}>{p.contact.phone}</a>}
              {p.links.map((l) => <a key={l.url} href={l.url} {...ext}>{l.kind === "portfolio" ? displayUrl(l.url) : l.label} ↗</a>)}
            </div>
          </section>
        )}
      </main>
      <footer className="s-foot s-grid">
        <span>{p.name}</span>
        <span>Made with Folio by Work2Hire</span>
      </footer>
    </div>
  );
}

export const swissCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--ink:#111;--paper:#fff;--mute:#6b6b6b;--rule:#111}
body{background:var(--paper);color:var(--ink);font-family:"Inter Tight","Helvetica Neue",Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;letter-spacing:-.01em}
::selection{background:var(--accent);color:#fff}
.s-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding-inline:40px;max-width:1440px;margin:0 auto}
.s-top{padding-top:20px;padding-bottom:20px;border-bottom:2px solid var(--rule);font-size:13px;line-height:1.45;position:sticky;top:0;background:var(--paper);z-index:20}
.s-top-name{grid-column:span 3;font-weight:700;text-decoration:none}
.s-top-col{grid-column:span 3;display:flex;flex-direction:column}
.s-top-col a{text-decoration:none;width:fit-content}
.s-top-col a:hover{color:var(--accent)}
.s-hero{padding-top:72px;padding-bottom:56px;border-bottom:2px solid var(--rule);align-items:end;row-gap:28px}
.s-name{grid-column:1 / span 10;font-size:clamp(64px,13.5vw,212px);line-height:.84;font-weight:800;letter-spacing:-.055em;display:flex;flex-direction:column}
.s-block{grid-column:11 / span 2;aspect-ratio:1;background:var(--accent);align-self:start;margin-top:10px;transition:transform .6s cubic-bezier(.2,.7,.2,1),border-radius .6s}
.s-hero:hover .s-block{transform:rotate(90deg);border-radius:50%}
.s-hero:has(.s-poster) .s-name{grid-column:1 / span 7;grid-row:1;font-size:clamp(56px,9.6vw,168px)}
.s-poster{grid-column:8 / span 5;grid-row:1 / span 2;align-self:stretch;margin:0;background:var(--accent);position:relative;overflow:hidden;min-height:380px}
.s-poster::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 47px,rgba(0,0,0,.08) 47px 48px),repeating-linear-gradient(90deg,transparent 0 47px,rgba(0,0,0,.08) 47px 48px);pointer-events:none}
.s-poster-img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:92%;width:auto;max-width:100%;object-fit:contain;object-position:50% 100%;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
.s-hero:hover .s-poster-img{transform:translateX(-50%) translateY(-8px)}
.s-poster-circle .s-poster-img{height:84%;width:auto;aspect-ratio:1;bottom:50%;transform:translate(-50%,50%);border-radius:50%}
.s-hero:hover .s-poster-circle .s-poster-img{transform:translate(-50%,calc(50% - 8px))}
.s-poster-frame .s-poster-img,.s-poster-scene .s-poster-img{inset:0;transform:none;height:100%;width:100%;object-fit:cover;object-position:50% 25%}
.s-hero:hover .s-poster-frame .s-poster-img,.s-hero:hover .s-poster-scene .s-poster-img{transform:scale(1.03)}
.s-poster-frame::before,.s-poster-scene::before{display:none}
.s-poster~.s-headline{grid-column:1 / span 7;grid-row:2}
.s-data{grid-column:1 / -1;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;margin:28px 0 0;border-top:2px solid var(--rule);padding-top:14px}
.s-data div{grid-column:span 2}
.s-data .s-data-wide{grid-column:span 6}
.s-data dt{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}
.s-data dd{margin:6px 0 0;font-size:20px;font-weight:600;letter-spacing:-.02em;line-height:1.2}
.s-data .s-data-num{font-size:clamp(34px,4vw,56px);font-weight:800;letter-spacing:-.05em;line-height:.95;color:var(--accent)}
.s-headline{grid-column:1 / span 7;font-size:clamp(22px,2.6vw,34px);line-height:1.15;font-weight:500;letter-spacing:-.02em}
.s-section{padding-top:28px;padding-bottom:56px;border-bottom:1px solid var(--rule)}
.s-label{grid-column:span 3;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;display:flex;gap:14px;align-self:start;position:sticky;top:96px}
.s-label b{color:var(--accent);font-weight:700}
.s-body{grid-column:4 / span 9}
.s-about p{font-size:clamp(22px,2.4vw,32px);line-height:1.25;letter-spacing:-.02em;font-weight:500;max-width:30ch;max-width:none}
.s-about p+p{margin-top:16px;font-size:18px;font-weight:400;line-height:1.5;color:var(--mute)}
.s-row{border-top:1px solid var(--rule);padding:18px 14px;margin:0 -14px;background:linear-gradient(var(--accent),var(--accent)) 0 0/0 100% no-repeat;transition:background-size .45s cubic-bezier(.7,0,.2,1),color .3s}
.s-row:first-child{border-top:0}
.s-row:hover{background-size:100% 100%;color:#fff}
.s-row:hover .s-when,.s-row:hover .s-org,.s-row:hover .s-list li{color:#fff}
.s-row-head{display:grid;grid-template-columns:160px 1fr auto;gap:20px;align-items:baseline}
.s-when{font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums;transition:color .3s}
.s-h3{font-size:24px;font-weight:700;letter-spacing:-.025em;line-height:1.2}
.s-org{font-size:15px;color:var(--mute);text-align:right;transition:color .3s}
.s-list{list-style:none;margin:10px 0 0 180px;display:grid;gap:6px}
.s-list li{font-size:15px;color:#333;position:relative;padding-left:18px;transition:color .3s}
.s-list li::before{content:"–";position:absolute;left:0}
.s-projects{display:grid;gap:0}
.s-project{display:grid;grid-template-columns:80px 1fr;gap:20px;border-top:1px solid var(--rule);padding:22px 0}
.s-project:first-child{border-top:0}
.s-project .s-list{margin-left:0}
.s-pnum{font-size:40px;font-weight:800;letter-spacing:-.04em;line-height:1;color:var(--accent)}
.s-ptitle{font-size:clamp(28px,3.4vw,48px);font-weight:800;letter-spacing:-.04em;line-height:1}
.s-ptitle a{text-decoration:none;display:inline-flex;gap:12px;align-items:baseline}
.s-arrow{display:inline-block;color:var(--accent);opacity:0;transform:translateX(-16px);transition:opacity .3s,transform .35s cubic-bezier(.2,.7,.2,1)}
.s-ptitle a:hover .s-arrow{opacity:1;transform:none}
.s-pdesc{font-size:18px;margin-top:8px;font-weight:500}
.s-tech{font-size:13px;color:var(--mute);margin-top:12px;text-transform:uppercase;letter-spacing:.05em}
.s-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:32px 24px}
.s-colhead{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;border-top:4px solid var(--ink);padding-top:10px;margin-bottom:10px}
.s-plain{list-style:none;display:grid;gap:6px;font-size:15px}
.s-plain small{display:block;color:var(--mute);font-size:13px}
.s-plain a{text-decoration-color:var(--accent);text-underline-offset:3px}
.s-contact{padding:72px 40px 48px;max-width:1440px;margin:0 auto}
.s-contact-label{font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}
.s-contact-mail{display:block;font-size:clamp(34px,7.4vw,120px);font-weight:800;letter-spacing:-.05em;line-height:.95;text-decoration:none;margin-top:16px;word-break:break-word;transition:color .25s}
.s-contact-mail:hover{color:var(--accent)}
.s-contact-links{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:28px;font-size:16px;font-weight:500}
.s-contact-links a{text-decoration:none;border-bottom:2px solid var(--ink);transition:border-color .2s,color .2s}
.s-contact-links a:hover{color:var(--accent);border-color:var(--accent)}
.s-foot{border-top:2px solid var(--rule);padding-top:16px;padding-bottom:24px;font-size:13px}
.s-foot span:first-child{grid-column:span 6}.s-foot span:last-child{grid-column:span 6;text-align:right}
${motionCss(".s-row,.s-project,.s-cols>div,.s-about,.s-contact-mail")}
@media (max-width:1023px){.s-top-col:last-child{display:none}.s-top-name,.s-top-col{grid-column:span 4}.s-label{grid-column:1 / -1;position:static;margin-bottom:18px}.s-body{grid-column:1 / -1}.s-name{grid-column:1 / span 9}.s-block{grid-column:10 / span 3}.s-headline{grid-column:1 / -1}.s-poster{grid-column:8 / span 5;min-height:300px}.s-data div{grid-column:span 4}.s-data .s-data-wide{grid-column:1 / -1;margin-bottom:14px}}
@media (max-width:640px){.s-grid{padding-inline:18px;column-gap:12px}.s-top{position:static}.s-top-col{display:none}.s-top-name{grid-column:1 / -1}.s-hero{padding-top:40px}.s-name{grid-column:1 / span 9}.s-poster{grid-column:1 / -1;grid-row:auto;min-height:0;aspect-ratio:1;order:-1}.s-poster~.s-headline{grid-column:1 / -1;grid-row:auto}.s-hero:has(.s-poster) .s-name{grid-column:1 / -1;grid-row:auto;font-size:clamp(56px,17vw,120px)}.s-data{column-gap:12px}.s-data dd{font-size:17px}.s-row-head{grid-template-columns:1fr;gap:2px}.s-org{text-align:left}.s-list{margin-left:0}.s-project{grid-template-columns:44px 1fr;gap:12px}.s-pnum{font-size:26px}.s-contact{padding:48px 18px}}
`;
