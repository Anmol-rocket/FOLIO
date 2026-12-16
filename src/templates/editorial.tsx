import {
  BASE_CSS,
  ProgressBar,
  motionCss,
  LinkIcon,
  aboutParagraphs,
  dateRange,
  displayUrl,
  ext,
  navItems,
  telHref,
  visibility,
  Avatar,
  highlights,
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * EDITORIAL — a print-magazine portfolio: warm paper, a towering serif
 * masthead, a sticky index column and hairline-ruled entries.
 */
export function EditorialTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const nav = navItems(v);
  const paragraphs = aboutParagraphs(p.about);

  return (
    <div className="e-root">
      <ProgressBar />
      <header className="e-top">
        <div className="e-wrap e-top-in">
          <span className="e-kicker">Portfolio</span>
          <nav className="e-topnav" aria-label="Sections">
            {nav.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}
          </nav>
          {p.contact.location && <span className="e-kicker e-hide-sm">{p.contact.location}</span>}
        </div>
      </header>

      <main id="top" className="e-wrap">
        <section className={`e-mast${avatar ? " e-mast-cover" : ""}`}>
          <div className="e-mast-text">
            <h1 className="e-name rise">{p.name || "Portfolio"}</h1>
            <div className="e-mast-row rise rise-2">
              {p.headline && <p className="e-headline">{p.headline}</p>}
              <div className="e-mast-links">
                {p.contact.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
                {p.links.slice(0, 3).map((l) => <a key={l.url} href={l.url} {...ext}>{l.label}</a>)}
              </div>
            </div>
            {(status || h.degree || h.score) && (
              <dl className="e-brief rise rise-3">
                {status && (
                  <div>
                    <dt>{status.lead === "Studying at" ? "Now" : status.lead}</dt>
                    <dd>{status.role && <>{status.role}, </>}<i>{status.company}</i></dd>
                  </div>
                )}
                {h.degree && (h.degree.title || h.degree.school) && (
                  <div>
                    <dt>Studied</dt>
                    <dd>{h.degree.title}{h.degree.title && h.degree.school ? ", " : ""}<i>{h.degree.school}</i>{h.degree.year && <> &rsquo;{h.degree.year.slice(2)}</>}</dd>
                  </div>
                )}
                {(h.projects > 0 || h.score || h.years) && (
                  <div>
                    <dt>In numbers</dt>
                    <dd>{[h.years ? `${h.years}+ yrs experience` : "", h.projects ? `${h.projects} project${h.projects === 1 ? "" : "s"}` : "", h.internships ? `${h.internships} internship${h.internships === 1 ? "" : "s"}` : "", h.score ? `${h.score.label} ${h.score.value}` : ""].filter(Boolean).join(" · ")}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          {avatar && (
            <figure className={`e-cover e-cover--${avatar.shape} rise rise-2`}>
              <div className="e-cover-frame"><Avatar a={avatar} className="e-cover-img" /></div>
              <figcaption><b>Fig. 1</b> {p.name ? `${p.name}, drawn` : "Portrait"}{p.contact.location ? ` — ${p.contact.location}` : ""}.</figcaption>
            </figure>
          )}
        </section>

        {v.about && (
          <section id="about" className="e-row">
            <h2 className="e-label">About</h2>
            <div className="e-body">
              <p className="e-lede">{paragraphs[0]}</p>
              {paragraphs.slice(1).map((t, i) => <p key={i} className="e-text">{t}</p>)}
            </div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="e-row">
            <h2 className="e-label">Experience</h2>
            <div className="e-body">
              {p.experience.map((e, i) => (
                <article key={i} className="e-entry">
                  <div className="e-when">{dateRange(e.startDate, e.endDate)}</div>
                  <div>
                    <h3 className="e-h3">{e.role || e.company}</h3>
                    <p className="e-where">
                      {[e.role ? e.company : "", e.location, e.type === "internship" ? "Internship" : ""].filter(Boolean).join(" — ")}
                    </p>
                    {e.bullets.length > 0 && <ul className="e-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="e-row">
            <h2 className="e-label">Selected work</h2>
            <div className="e-body e-projects">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <article key={i} className="e-project">
                  <span className="e-no">No. {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="e-ptitle">
                    {x.link ? <a href={x.link} {...ext}>{x.name} <span aria-hidden="true">↗</span></a> : x.name}
                  </h3>
                  {x.description && <p className="e-pdesc">{x.description}</p>}
                  {x.bullets.length > 0 && <ul className="e-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  {(x.tech.length > 0 || x.date) && (
                    <p className="e-small">{[x.tech.join(" / "), x.date].filter(Boolean).join("   ·   ")}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && (
          <section id="skills" className="e-row">
            <h2 className="e-label">Skills</h2>
            <div className="e-body">
              <dl className="e-dl">
                {p.skills.map((g, i) => (
                  <div key={i}>
                    <dt>{g.category || "Toolkit"}</dt>
                    <dd>{g.items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="e-row">
            <h2 className="e-label">Education</h2>
            <div className="e-body">
              {p.education.map((e, i) => (
                <article key={i} className="e-entry">
                  <div className="e-when">{dateRange(e.startDate, e.endDate)}</div>
                  <div>
                    <h3 className="e-h3">{e.institution || e.degree}</h3>
                    <p className="e-where">{[e.institution ? e.degree : "", e.location].filter(Boolean).join(" — ")}</p>
                    {e.grade && <p className="e-small">{e.grade}</p>}
                    {e.details.length > 0 && <ul className="e-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {v.certifications && (
          <section id="certifications" className="e-row">
            <h2 className="e-label">Certifications</h2>
            <div className="e-body">
              <ul className="e-index">
                {p.certifications.map((c, i) => (
                  <li key={i}>
                    <span>{c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}{c.issuer && <em> — {c.issuer}</em>}</span>
                    <span className="e-small">{c.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {v.achievements && (
          <section id="achievements" className="e-row">
            <h2 className="e-label">Honours</h2>
            <div className="e-body">
              <ol className="e-olist">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ol>
            </div>
          </section>
        )}

        {v.extras &&
          p.extras.map((x, i) => (
            <section key={i} className="e-row">
              <h2 className="e-label">{x.title}</h2>
              <div className="e-body"><ul className="e-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul></div>
            </section>
          ))}

        {v.contact && (
          <section id="contact" className="e-contact">
            <p className="e-kicker">Correspondence</p>
            {p.contact.email ? (
              <a className="e-big" href={`mailto:${p.contact.email}`}>{p.contact.email}</a>
            ) : (
              <p className="e-big">Get in touch</p>
            )}
            <div className="e-contact-links">
              {p.contact.phone && <a href={telHref(p.contact.phone)}>{p.contact.phone}</a>}
              {p.links.map((l) => (
                <a key={l.url} href={l.url} {...ext}><LinkIcon kind={l.kind} size={15} /> {l.kind === "portfolio" ? displayUrl(l.url) : l.label}</a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="e-wrap e-foot">
        <span>{p.name}</span>
        <span>Set in Fraunces &amp; Inter · Made with Folio by Work2Hire</span>
      </footer>
    </div>
  );
}

export const editorialCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--paper:#f6f1e7;--ink:#1d1b16;--mute:#6b6355;--rule:#d9cfbd;--serif:"Fraunces",Georgia,"Times New Roman",serif}
body{background:var(--paper);color:var(--ink);font-family:"Inter",system-ui,sans-serif;font-size:16px;line-height:1.6}
::selection{background:var(--accent);color:var(--paper)}
.e-wrap{max-width:1180px;margin:0 auto;padding:0 40px}
.e-top{border-bottom:1px solid var(--ink);position:sticky;top:0;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(8px);z-index:10}
.e-top-in{display:flex;align-items:center;justify-content:space-between;height:54px;gap:16px}
.e-kicker{font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:var(--mute)}
.e-topnav{display:flex;gap:22px;font-size:13px;overflow-x:auto;scrollbar-width:none}
.e-topnav a{text-decoration:none;white-space:nowrap}
.e-topnav a:hover{color:var(--accent)}
.e-mast{padding:72px 0 40px;border-bottom:3px double var(--ink)}
.e-mast-cover{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:56px;align-items:end}
.e-mast-cover .e-name{font-size:clamp(56px,9vw,132px)}
.e-brief{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:40px 0 0;border-top:1px solid var(--ink)}
.e-brief div{padding:14px 18px 0 0}
.e-brief div+div{padding-left:18px;border-left:1px solid var(--rule)}
.e-brief dt{font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:var(--mute)}
.e-brief dd{margin:6px 0 0;font-family:var(--serif);font-size:18px;line-height:1.35}
.e-brief i{font-style:italic}
.e-cover{margin:0}
.e-cover-frame{aspect-ratio:480/690;overflow:hidden;background:var(--paper-2,#efe7d6);box-shadow:0 1px 0 var(--ink),0 24px 50px -30px rgba(29,27,22,.5)}
.e-cover-img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.e-cover:hover .e-cover-img{transform:scale(1.03)}
.e-cover--circle .e-cover-frame,.e-cover--cutout .e-cover-frame,.e-cover--ink .e-cover-frame{display:grid;place-items:end center;background:color-mix(in srgb,var(--accent) 12%,var(--paper))}
.e-cover--circle .e-cover-img{width:84%;height:auto;aspect-ratio:1;border-radius:50%;place-self:center}
.e-cover--cutout .e-cover-img,.e-cover--ink .e-cover-img{object-fit:contain;object-position:50% 100%;padding:28px 18px 0}
.e-cover--ink .e-cover-img{mix-blend-mode:multiply}
.e-cover figcaption{font-size:12.5px;color:var(--mute);margin-top:10px;line-height:1.45;font-style:italic;font-family:var(--serif)}
.e-cover figcaption b{font-style:normal;font-family:var(--sans,inherit);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);margin-right:6px}
.e-name{font-family:var(--serif);font-weight:400;font-size:clamp(56px,11vw,148px);line-height:.92;letter-spacing:-.035em;font-variation-settings:"opsz" 144,"SOFT" 50}
.e-mast-row{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-top:28px}
.e-headline{font-family:var(--serif);font-style:italic;font-size:clamp(22px,3vw,32px);color:var(--accent);max-width:640px;line-height:1.25}
.e-mast-links{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:14px}
.e-mast-links a{text-decoration:none;border-bottom:1px solid var(--rule)}
.e-mast-links a:hover{border-color:var(--accent);color:var(--accent)}
.e-row{display:grid;grid-template-columns:220px 1fr;gap:40px;padding:48px 0;border-bottom:1px solid var(--rule)}
.e-label{font-size:12px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;position:sticky;top:78px;align-self:start}
.e-lede{font-family:var(--serif);font-size:clamp(22px,2.6vw,30px);line-height:1.4;font-weight:350}
.e-lede::first-letter{float:left;font-size:3.3em;line-height:.85;padding:6px 10px 0 0;color:var(--accent);font-weight:500}
.e-text{margin-top:18px;color:var(--mute);font-size:17px;max-width:720px}
.e-entry{display:grid;grid-template-columns:170px 1fr;gap:28px;padding:22px 0;border-top:1px solid var(--rule)}
.e-entry:first-child{border-top:0;padding-top:0}
.e-when{font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums;padding-top:6px}
.e-h3{font-family:var(--serif);font-size:26px;font-weight:500;line-height:1.2;letter-spacing:-.01em}
.e-where{color:var(--mute);margin-top:4px;font-size:15px}
.e-list{list-style:none;margin-top:12px;display:grid;gap:8px}
.e-list li{padding-left:22px;position:relative;font-size:15.5px}
.e-list li::before{content:"—";position:absolute;left:0;color:var(--accent)}
.e-projects{display:grid;grid-template-columns:repeat(2,1fr);gap:40px 48px}
.e-project{border-top:2px solid var(--ink);padding-top:16px}
.e-no{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:700}
.e-ptitle{font-family:var(--serif);font-size:34px;font-weight:450;line-height:1.08;margin-top:8px;letter-spacing:-.02em}
.e-ptitle a{text-decoration:none}.e-ptitle a:hover{color:var(--accent)}
.e-pdesc{font-family:var(--serif);font-style:italic;color:var(--mute);font-size:19px;margin-top:6px}
.e-small{font-size:13px;color:var(--mute);margin-top:12px;letter-spacing:.01em}
.e-dl{margin:0;display:grid;gap:18px}
.e-dl div{display:grid;grid-template-columns:200px 1fr;gap:20px;border-bottom:1px dotted var(--rule);padding-bottom:16px}
.e-dl dt{font-family:var(--serif);font-size:20px;font-style:italic}
.e-dl dd{margin:0;font-size:16px;line-height:1.7}
.e-index{list-style:none;display:grid}
.e-index li{display:flex;justify-content:space-between;gap:20px;padding:12px 0;border-bottom:1px dotted var(--rule);font-size:17px}
.e-index em{color:var(--mute)}
.e-index a{text-decoration-color:var(--accent)}
.e-olist{margin:0;padding-left:0;list-style:none;counter-reset:h;display:grid;gap:14px}
.e-olist li{counter-increment:h;display:grid;grid-template-columns:48px 1fr;font-size:17px}
.e-olist li::before{content:counter(h,upper-roman) ".";font-family:var(--serif);color:var(--accent);font-size:18px}
.e-contact{padding:96px 0 72px;text-align:center}
.e-big{display:inline-block;font-family:var(--serif);font-size:clamp(30px,6vw,76px);line-height:1.05;letter-spacing:-.03em;margin-top:18px;text-decoration:none;word-break:break-word;border-bottom:3px solid var(--accent)}
.e-big:hover{color:var(--accent)}
.e-contact-links{display:flex;justify-content:center;flex-wrap:wrap;gap:10px 28px;margin-top:32px;font-size:15px}
.e-contact-links a{display:inline-flex;align-items:center;gap:6px;text-decoration:none;border-bottom:1px solid var(--rule)}
.e-foot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px solid var(--ink);padding-top:18px;padding-bottom:28px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
@media (max-width:900px){.e-mast-cover{grid-template-columns:minmax(0,1fr) 200px;gap:28px}.e-brief{grid-template-columns:1fr}.e-brief div+div{border-left:0;padding-left:0;border-top:1px solid var(--rule)}.e-brief div{padding:12px 0}.e-row{grid-template-columns:1fr;gap:18px}.e-label{position:static}.e-projects{grid-template-columns:1fr}.e-dl div{grid-template-columns:1fr;gap:4px}}
@media (max-width:640px){.e-mast-cover{grid-template-columns:1fr}.e-cover{width:62%;grid-row:1}.e-wrap{padding:0 20px}.e-topnav{display:none}.e-hide-sm{display:none}.e-entry{grid-template-columns:1fr;gap:4px}.e-mast{padding:44px 0 28px}.e-h3{font-size:22px}.e-ptitle{font-size:28px}.e-index li{flex-direction:column;gap:2px}}
.e-ptitle a,.e-mast-links a,.e-contact-links a{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .35s ease,color .2s}
.e-ptitle a:hover,.e-mast-links a:hover,.e-contact-links a:hover{background-size:100% 1px}
.e-index li{transition:padding-left .3s ease}.e-index li:hover{padding-left:10px}
.e-olist li{transition:transform .3s ease}.e-olist li:hover{transform:translateX(6px)}
${motionCss(".e-row,.e-entry,.e-project,.e-contact")}
`;
