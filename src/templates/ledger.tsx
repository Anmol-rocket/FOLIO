import {
  BASE_CSS,
  LinkIcon,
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
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * LEDGER — the résumé as a beautifully typeset document: a paper sheet on a
 * desk, a contact/skills sidebar, collapsible entries (native <details>) and
 * print-perfect styles. Ideal when the portfolio doubles as a CV.
 */
export function LedgerTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const paragraphs = aboutParagraphs(p.about);
  const hasSide = v.contact || v.skills || v.education || v.certifications;

  return (
    <div className="l-root">
      <ProgressBar />
      <main id="top" className="l-desk">
        <article className="l-sheet rise">
          <header className="l-head">
            <div className="l-id">
              {avatar && (
                <figure className={`l-photo l-photo-${avatar.shape}`}>
                  <Avatar a={avatar} className="l-photo-img" />
                </figure>
              )}
              <div>
                <h1 className="l-name">{p.name || "Curriculum Vitae"}</h1>
                {p.headline && <p className="l-headline">{p.headline}</p>}
                {(status || h.years || h.projects > 0) && (
                  <p className="l-summary">
                    {[
                      status ? `${status.lead} ${[status.role, status.company].filter(Boolean).join(", ")}` : "",
                      h.years ? `${h.years}+ years experience` : "",
                      h.projects ? `${h.projects} project${h.projects === 1 ? "" : "s"}` : "",
                      h.score ? `${h.score.label} ${h.score.value}` : "",
                    ].filter(Boolean).join("  ·  ")}
                  </p>
                )}
              </div>
            </div>
            {(p.contact.email || p.contact.location) && (
              <div className="l-head-meta">
                {p.contact.location && <span>{p.contact.location}</span>}
                {p.contact.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
              </div>
            )}
          </header>

          <div className={`l-body ${hasSide ? "" : "l-body-single"}`}>
            {hasSide && (
              <aside className="l-side">
                {v.contact && (
                  <section id="contact" className="l-block">
                    <h2 className="l-label">Contact</h2>
                    <ul className="l-contact">
                      {p.contact.email && <li><a href={`mailto:${p.contact.email}`}>{p.contact.email}</a></li>}
                      {p.contact.phone && <li><a href={telHref(p.contact.phone)}>{p.contact.phone}</a></li>}
                      {p.links.map((l) => (
                        <li key={l.url}>
                          <a href={l.url} {...ext}><LinkIcon kind={l.kind} size={13} /> {l.kind === "portfolio" ? displayUrl(l.url) : l.label}</a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {v.skills && (
                  <section id="skills" className="l-block">
                    <h2 className="l-label">Skills</h2>
                    {p.skills.map((g, i) => (
                      <div key={i} className="l-skill">
                        {g.category && <h3 className="l-mini">{g.category}</h3>}
                        <p>{g.items.join(", ")}</p>
                      </div>
                    ))}
                  </section>
                )}
                {v.education && (
                  <section id="education" className="l-block">
                    <h2 className="l-label">Education</h2>
                    {p.education.map((e, i) => (
                      <div key={i} className="l-edu">
                        <h3 className="l-mini l-mini-strong">{e.institution || e.degree}</h3>
                        {e.institution && e.degree && <p>{e.degree}</p>}
                        <p className="l-dim">{[dateRange(e.startDate, e.endDate), e.grade].filter(Boolean).join(" · ")}</p>
                        {e.details.map((d, j) => <p key={j} className="l-dim">{d}</p>)}
                      </div>
                    ))}
                  </section>
                )}
                {v.certifications && (
                  <section className="l-block">
                    <h2 className="l-label">Certifications</h2>
                    {p.certifications.map((c, i) => (
                      <div key={i} className="l-edu">
                        <h3 className="l-mini l-mini-strong">{c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}</h3>
                        {(c.issuer || c.date) && <p className="l-dim">{[c.issuer, c.date].filter(Boolean).join(" · ")}</p>}
                      </div>
                    ))}
                  </section>
                )}
              </aside>
            )}

            <div className="l-main">
              {v.about && (
                <section id="about" className="l-block">
                  <h2 className="l-label">Profile</h2>
                  {paragraphs.map((t, i) => <p key={i} className={i === 0 ? "l-lede" : "l-text"}>{t}</p>)}
                </section>
              )}

              {v.experience && (
                <section id="experience" className="l-block">
                  <h2 className="l-label">Experience</h2>
                  {p.experience.map((e, i) => (
                    <details key={i} className="l-entry" open>
                      <summary>
                        <span className="l-entry-title">
                          <b>{e.role || e.company}</b>
                          {e.role && e.company && <span>, {e.company}</span>}
                        </span>
                        <span className="l-entry-when">{dateRange(e.startDate, e.endDate)}</span>
                      </summary>
                      {(e.location || e.type === "internship") && (
                        <p className="l-dim l-entry-sub">{[e.location, e.type === "internship" ? "Internship" : ""].filter(Boolean).join(" · ")}</p>
                      )}
                      {e.bullets.length > 0 && <ul className="l-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                    </details>
                  ))}
                </section>
              )}

              {v.projects && (
                <section id="projects" className="l-block">
                  <h2 className="l-label">Projects</h2>
                  {p.projects.filter((x) => x.name).map((x, i) => (
                    <details key={i} className="l-entry" open>
                      <summary>
                        <span className="l-entry-title">
                          <b>{x.link ? <a href={x.link} {...ext}>{x.name}</a> : x.name}</b>
                          {x.description && <span> — <i>{x.description}</i></span>}
                        </span>
                        <span className="l-entry-when">{x.date}</span>
                      </summary>
                      {x.tech.length > 0 && <p className="l-dim l-entry-sub">{x.tech.join(" · ")}</p>}
                      {x.bullets.length > 0 && <ul className="l-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                    </details>
                  ))}
                </section>
              )}

              {v.achievements && (
                <section className="l-block">
                  <h2 className="l-label">Achievements</h2>
                  <ul className="l-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </section>
              )}

              {v.extras &&
                p.extras.map((x, i) => (
                  <section key={i} className="l-block">
                    <h2 className="l-label">{x.title}</h2>
                    <ul className="l-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                  </section>
                ))}
            </div>
          </div>
        </article>
        <footer className="l-foot">Made with Folio by Work2Hire · Tip: print this page for a ready-to-send CV</footer>
      </main>
    </div>
  );
}

export const ledgerCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--desk:#e7e4dd;--sheet:#fffdf8;--ink:#1f1d1a;--mute:#6f6a60;--rule:#e2ddd2;--serif:"Newsreader",Georgia,"Times New Roman",serif;--sans:"Inter",system-ui,sans-serif}
body{background:var(--desk);color:var(--ink);font-family:var(--serif);font-size:17px;line-height:1.55}
::selection{background:color-mix(in srgb,var(--accent) 25%,transparent)}
.l-desk{padding:56px 24px 32px}
.l-sheet{max-width:1000px;margin:0 auto;background:var(--sheet);border-radius:4px;box-shadow:0 1px 0 rgba(0,0,0,.04),0 20px 50px -30px rgba(40,30,10,.45);border-top:6px solid var(--accent);padding:64px 72px 72px}
.l-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;padding-bottom:28px;border-bottom:1px solid var(--ink)}
/* the whole sheet rises in without fading, so its content is visible on the first paint (LCP) */
.l-sheet.rise{animation-name:l-rise}
@keyframes l-rise{from{transform:translateY(14px)}to{transform:none}}
.l-id{display:flex;align-items:center;gap:26px}
.l-photo{margin:0;flex:none;width:112px;height:112px;padding:5px;background:#fff;border:1px solid var(--rule);box-shadow:0 1px 0 var(--rule),0 10px 24px -16px rgba(31,29,26,.45)}
.l-photo-img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;filter:saturate(.85)}
.l-photo-circle{border-radius:50%}.l-photo-circle .l-photo-img{border-radius:50%}
.l-photo-cutout .l-photo-img,.l-photo-ink .l-photo-img{object-fit:contain;object-position:50% 100%;background:color-mix(in srgb,var(--accent) 8%,#fff)}
.l-summary{font-family:var(--sans);font-size:13px;color:var(--mute);margin-top:12px;line-height:1.5;white-space:pre-wrap}
.l-name{font-size:clamp(40px,5.6vw,62px);font-weight:500;letter-spacing:-.025em;line-height:1}
.l-headline{font-style:italic;font-size:22px;color:var(--accent);margin-top:10px}
.l-head-meta{display:flex;flex-direction:column;align-items:flex-end;font-family:var(--sans);font-size:13px;color:var(--mute);gap:2px}
.l-head-meta a{color:var(--ink)}
.l-body{display:grid;grid-template-columns:260px 1fr;gap:56px;padding-top:36px}
.l-body-single{grid-template-columns:1fr}
.l-side{border-right:1px solid var(--rule);padding-right:32px}
.l-block+.l-block{margin-top:34px}
.l-label{font-family:var(--sans);font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:14px;display:flex;align-items:center;gap:10px}
.l-main .l-label::after{content:"";flex:1;height:1px;background:var(--rule)}
.l-contact{list-style:none;display:grid;gap:7px;font-family:var(--sans);font-size:13.5px}
.l-contact a,.l-head-meta a,.l-edu a,.l-entry-title a{text-decoration:none;background:linear-gradient(var(--accent),var(--accent)) 0 100%/0 1px no-repeat;transition:background-size .35s ease,color .2s;word-break:break-word}
.l-contact a{display:inline-flex;align-items:center;gap:6px}
.l-contact a:hover,.l-head-meta a:hover,.l-edu a:hover,.l-entry-title a:hover{background-size:100% 1px;color:var(--accent)}
.l-skill+.l-skill{margin-top:12px}
.l-skill p{font-size:15px;line-height:1.5}
.l-mini{font-family:var(--sans);font-size:12px;font-weight:600;color:var(--mute);margin-bottom:2px}
.l-mini-strong{color:var(--ink);font-size:14px;font-family:var(--serif);font-weight:600}
.l-edu+.l-edu{margin-top:14px}
.l-edu p{font-size:15px}
.l-dim{color:var(--mute);font-size:14px}
.l-lede{font-size:21px;line-height:1.5}
.l-text{margin-top:12px;color:var(--mute)}
.l-entry{position:relative;padding:12px 0 12px 18px;margin-left:-18px;border-radius:2px}
.l-entry::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:2px;background:var(--accent);transform:scaleY(0);transform-origin:top;transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.l-entry:hover::before{transform:scaleY(1)}
.l-entry summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:16px;align-items:baseline}
.l-entry summary::-webkit-details-marker{display:none}
.l-entry-title{font-size:18px}
.l-entry-title b{font-weight:600}
.l-entry-title::before{content:"";display:inline-block;width:0;height:0;border-left:5px solid var(--mute);border-top:4px solid transparent;border-bottom:4px solid transparent;margin-right:9px;vertical-align:middle;transition:transform .25s}
.l-entry[open] .l-entry-title::before{transform:rotate(90deg)}
.l-entry-when{font-family:var(--sans);font-size:12.5px;color:var(--mute);white-space:nowrap;font-variant-numeric:tabular-nums}
.l-entry-sub{margin:2px 0 0 14px;font-family:var(--sans);font-size:12.5px}
.l-entry .l-list{margin-left:14px}
.l-entry[open]>*:not(summary){animation:l-open .35s ease}
@keyframes l-open{from{opacity:0}to{opacity:1}}
.l-list{list-style:none;margin-top:8px;display:grid;gap:6px}
.l-list li{position:relative;padding-left:16px;font-size:16px}
.l-list li::before{content:"·";position:absolute;left:2px;color:var(--accent);font-weight:700}
.l-foot{max-width:1000px;margin:20px auto 0;text-align:center;font-family:var(--sans);font-size:12px;color:#55514a}
${motionCss(".l-main .l-block,.l-side .l-block")}
@media (max-width:860px){.l-sheet{padding:40px 28px 48px}.l-body{grid-template-columns:1fr;gap:32px}.l-side{border-right:0;padding-right:0;border-bottom:1px solid var(--rule);padding-bottom:28px;order:2}.l-head-meta{align-items:flex-start}.l-id{align-items:flex-start;gap:18px}.l-photo{width:88px;height:88px}}
@media (max-width:520px){.l-id{flex-direction:column}.l-desk{padding:0}.l-sheet{border-radius:0;padding:32px 20px 40px}.l-entry summary{flex-direction:column;gap:2px}.l-foot{padding:0 16px 24px}}
@media print{body{background:#fff}.l-desk{padding:0}.l-sheet{box-shadow:none;border-top:0;padding:0;max-width:none}.l-foot{display:none}.l-entry::before,.l-entry-title::before{display:none}.l-entry,.l-entry summary{padding-left:0;margin-left:0}a{color:inherit;background:none!important}}
`;
