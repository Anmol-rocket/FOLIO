import {
  BASE_CSS,
  ProgressBar,
  aboutParagraphs,
  allSkills,
  dateRange,
  displayUrl,
  ext,
  Avatar,
  firstName,
  highlights,
  keyFacts,
  motionCss,
  statusLine,
  navItems,
  telHref,
  visibility,
  type TemplateProps,
} from "./shared";

/**
 * STUDIO — a creative-agency portfolio: an endless name marquee, oversized
 * project rows that expand on click (native <details>, no JS), serif-italic
 * accents and a reverse-scrolling skills band.
 */
export function StudioTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const facts = keyFacts(p, v, 3, h);
  const ring = [p.headline || "Portfolio", h.location || firstName(p.name), h.topSkills[0]].filter(Boolean).join("  ✳  ").toUpperCase().slice(0, 64) + "  ✳";
  const nav = navItems(v);
  const skills = allSkills(p);
  const paragraphs = aboutParagraphs(p.about);
  const marquee = p.name || "Portfolio";

  return (
    <div className="t-root">
      <ProgressBar />
      <header className="t-nav">
        <a href="#top" className="t-mark">{firstName(p.name) || "Studio"}<i>®</i></a>
        <nav className="t-links" aria-label="Sections">
          {nav.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}
        </nav>
        {p.contact.email && <a className="t-pill" href={`mailto:${p.contact.email}`}>Say hello</a>}
      </header>

      <main id="top">
        <section className="t-hero">
          <h1 className="sr-only">{[p.name, p.headline].filter(Boolean).join(" — ") || "Portfolio"}</h1>
          <div className="t-marquee">
            <div className="t-marquee-track" aria-hidden="true">
              {[0, 1].map((k) => (
                <span key={k} className="t-marquee-set">
                  <span>{marquee}</span>
                  <em>{p.headline ? `— ${p.headline} —` : "—"}</em>
                  <span>{marquee}</span>
                  <em>{p.headline ? `— ${p.headline} —` : "—"}</em>
                </span>
              ))}
            </div>
          </div>
          <div className="t-wrap t-hero-meta">
            {avatar && (
              <figure className={`t-sticker rise t-sticker-${avatar.shape}`}>
                <svg className="t-ring" viewBox="0 0 200 200" aria-hidden="true">
                  <defs><path id="t-ring-path" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" /></defs>
                  <text><textPath href="#t-ring-path" textLength="538" lengthAdjust="spacing">{ring}</textPath></text>
                </svg>
                <Avatar a={avatar} className="t-face" />
              </figure>
            )}
            <div className="t-hero-copy rise rise-2">
              {p.headline && <p className="t-role">{p.headline}</p>}
              {status && (
                <p className="t-status">
                  {h.now && <span className="t-live" aria-hidden="true" />}
                  {status.lead} {status.role && <>{status.role} </>}{status.company && <>at <em>{status.company}</em></>}
                </p>
              )}
            </div>
            <div className="t-hero-side rise rise-3">
              {p.contact.location && <p className="t-loc">Based in <em>{p.contact.location}</em></p>}
              {facts.length > 0 && (
                <dl className="t-facts">
                  {facts.map((f) => (
                    <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                  ))}
                </dl>
              )}
            </div>
            <a href={v.projects ? "#projects" : "#experience"} className="t-scroll rise rise-4" aria-label="Scroll to work">
              <span>Scroll</span>↓
            </a>
          </div>
        </section>

        {v.about && (
          <section id="about" className="t-wrap t-section t-about">
            <h2 className="t-eyebrow">(About)</h2>
            <div>
              <p className="t-statement">{paragraphs[0]}</p>
              {paragraphs.slice(1).map((t, i) => <p key={i} className="t-text">{t}</p>)}
            </div>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="t-wrap t-section">
            <div className="t-section-head">
              <h2 className="t-eyebrow">(Selected work)</h2>
              <p className="t-count">{String(p.projects.filter((x) => x.name).length).padStart(2, "0")}</p>
            </div>
            <div className="t-work">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <details key={i} className="t-work-row" open={i === 0}>
                  <summary>
                    <span className="t-work-idx">{String(i + 1).padStart(2, "0")}</span>
                    <span className="t-work-name">{x.name}</span>
                    <span className="t-work-meta">{x.tech.slice(0, 3).join(", ") || x.date}</span>
                    <span className="t-plus" aria-hidden="true" />
                  </summary>
                  <div className="t-work-body">
                    {x.description && <p className="t-work-desc"><em>{x.description}</em></p>}
                    {x.bullets.length > 0 && <ul className="t-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                    <div className="t-work-foot">
                      {x.tech.length > 0 && <span>{x.tech.join(" · ")}</span>}
                      {x.link && <a href={x.link} {...ext} className="t-ulink">View project ↗</a>}
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="t-wrap t-section">
            <h2 className="t-eyebrow">(Experience)</h2>
            <div className="t-exp">
              {p.experience.map((e, i) => (
                <article key={i} className="t-exp-row">
                  <p className="t-exp-when"><em>{dateRange(e.startDate, e.endDate)}</em></p>
                  <div>
                    <h3 className="t-h3">{e.role || e.company}</h3>
                    <p className="t-sub">{[e.role ? e.company : "", e.location, e.type === "internship" ? "Internship" : ""].filter(Boolean).join(" — ")}</p>
                    {e.bullets.length > 0 && <ul className="t-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && skills.length > 0 && (
          <section id="skills" className="t-band" aria-label="Skills">
            <div className="t-band-track">
              {[0, 1].map((k) => (
                <span key={k} className="t-band-set" aria-hidden={k === 1}>
                  {skills.map((s) => <span key={s}>{s}<i>✳</i></span>)}
                </span>
              ))}
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="t-wrap t-section">
            <h2 className="t-eyebrow">(Education)</h2>
            <div className="t-exp">
              {p.education.map((e, i) => (
                <article key={i} className="t-exp-row">
                  <p className="t-exp-when"><em>{dateRange(e.startDate, e.endDate)}</em></p>
                  <div>
                    <h3 className="t-h3">{e.institution || e.degree}</h3>
                    <p className="t-sub">{[e.institution ? e.degree : "", e.grade, e.location].filter(Boolean).join(" — ")}</p>
                    {e.details.length > 0 && <ul className="t-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(v.certifications || v.achievements || v.extras) && (
          <section className="t-wrap t-section">
            <h2 className="t-eyebrow">(Recognition)</h2>
            <div className="t-cols">
              {v.certifications && (
                <div>
                  <h3 className="t-colhead">Certifications</h3>
                  <ul className="t-list">
                    {p.certifications.map((c, i) => (
                      <li key={i}>
                        {c.link ? <a href={c.link} {...ext} className="t-ulink">{c.title}</a> : c.title}
                        {(c.issuer || c.date) && <em className="t-dim"> — {[c.issuer, c.date].filter(Boolean).join(", ")}</em>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {v.achievements && (
                <div>
                  <h3 className="t-colhead">Achievements</h3>
                  <ul className="t-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </div>
              )}
              {v.extras &&
                p.extras.map((x, i) => (
                  <div key={i}>
                    <h3 className="t-colhead">{x.title}</h3>
                    <ul className="t-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                  </div>
                ))}
            </div>
          </section>
        )}

        {v.contact && (
          <section id="contact" className="t-contact">
            <div className="t-wrap">
              <h2 className="t-eyebrow t-eyebrow-light">(Contact)</h2>
              <h2 className="t-contact-title">Have a project <em>in mind?</em></h2>
              {p.contact.email && <a href={`mailto:${p.contact.email}`} className="t-contact-mail">{p.contact.email}</a>}
              <div className="t-contact-links">
                {p.contact.phone && <a href={telHref(p.contact.phone)}>{p.contact.phone}</a>}
                {p.links.map((l) => <a key={l.url} href={l.url} {...ext}>{l.kind === "portfolio" ? displayUrl(l.url) : l.label}</a>)}
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="t-foot">
        <span>© {p.name}</span>
        <span>Made with Folio by Work2Hire</span>
      </footer>
    </div>
  );
}

export const studioCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--paper:#ecebe6;--ink:#141413;--mute:#5c5a54;--accent-ink:color-mix(in srgb,var(--accent) 70%,#000);--line:#c9c6bd;--display:"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;--serif:"Instrument Serif",Georgia,serif}
body{background:var(--paper);color:var(--ink);font-family:var(--display);font-size:17px;line-height:1.55}
.t-root{overflow-x:clip}
em{font-family:var(--serif);font-style:italic;font-weight:400;letter-spacing:0}
::selection{background:var(--accent);color:var(--paper)}
.t-wrap{max-width:1320px;margin:0 auto;padding:0 40px}
.t-nav{display:flex;align-items:center;gap:24px;padding:18px 40px;position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:blur(10px)}
.t-mark{font-weight:800;font-size:22px;letter-spacing:-.04em;text-decoration:none}
.t-mark i{font-style:normal;font-size:12px;vertical-align:super;margin-left:2px}
.t-links{display:flex;gap:26px;margin-left:auto;font-size:15px}
.t-links a{text-decoration:none;position:relative}
.t-links a::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:1.5px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .35s cubic-bezier(.7,0,.2,1)}
.t-links a:hover::after{transform:scaleX(1);transform-origin:left}
.t-pill{text-decoration:none;font-size:15px;font-weight:600;padding:10px 20px;border-radius:999px;background:var(--ink);color:var(--paper);transition:background .25s,transform .25s}
.t-pill:hover{background:var(--accent);transform:rotate(-3deg)}
.t-hero{padding-top:40px;border-bottom:1px solid var(--line)}
.t-marquee{overflow:hidden;white-space:nowrap;padding:12px 0}
.t-marquee-track{display:inline-flex;animation:t-slide 38s linear infinite}
.t-marquee:hover .t-marquee-track{animation-play-state:paused}
.t-marquee-set{display:inline-flex;align-items:baseline;gap:.35em;padding-right:.35em;font-size:clamp(72px,14vw,220px);font-weight:700;letter-spacing:-.05em;line-height:1}
.t-marquee-set em{font-size:.42em;color:var(--accent-ink);letter-spacing:-.01em}
@keyframes t-slide{to{transform:translateX(-50%)}}
.t-hero-meta{display:grid;grid-template-columns:auto 1.25fr 1fr auto;gap:36px;align-items:center;padding-top:28px;padding-bottom:40px}
.t-sticker{position:relative;width:176px;height:176px;margin:0;flex:none}
.t-ring{position:absolute;inset:0;width:100%;height:100%;animation:t-spin 28s linear infinite}
.t-ring text{font-size:11.5px;font-weight:700;letter-spacing:.14em;fill:var(--ink)}
.t-face{position:absolute;inset:26px;width:124px;height:124px;border-radius:50%;object-fit:cover;background:color-mix(in srgb,var(--accent) 16%,var(--paper))}
.t-sticker-cutout .t-face,.t-sticker-ink .t-face{object-fit:contain;object-position:50% 100%;padding:8px 6px 0}
.t-sticker-scene .t-face,.t-sticker-frame .t-face{object-position:50% 25%}
@keyframes t-spin{to{transform:rotate(360deg)}}
.t-hero-copy{display:grid;gap:14px}
.t-status{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .3em;font-size:17px;color:var(--mute)}
.t-status em{color:var(--ink);font-size:1.18em}
.t-live{width:9px;height:9px;border-radius:50%;background:var(--accent);align-self:center;margin-right:4px;box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 60%,transparent);animation:t-pulse 2.4s ease-out infinite}
@keyframes t-pulse{70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}
.t-hero-side{display:grid;gap:18px;align-content:center}
.t-facts{display:flex;gap:28px;margin:0}
.t-facts div{display:flex;flex-direction:column-reverse}
.t-facts dt{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute)}
.t-facts dd{margin:0;font-size:34px;font-weight:600;letter-spacing:-.04em;line-height:1.05}
.t-role{font-size:clamp(22px,2.4vw,30px);font-weight:500;letter-spacing:-.02em;line-height:1.15;max-width:18ch}
.t-loc{color:var(--mute);font-size:18px}
.t-scroll{display:grid;place-items:center;width:84px;height:84px;border:1px solid var(--ink);border-radius:50%;text-decoration:none;font-size:13px;line-height:1.1;transition:background .3s,color .3s}
.t-scroll:hover{background:var(--ink);color:var(--paper)}
.t-scroll span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em}
.t-section{padding-top:96px}
.t-eyebrow{font-size:14px;font-weight:400;color:var(--mute);margin-bottom:28px}
.t-eyebrow-light{color:color-mix(in srgb,var(--paper) 65%,transparent)}
.t-about{display:grid;grid-template-columns:1fr 3fr;gap:40px}
.t-statement{font-size:clamp(28px,3.6vw,52px);line-height:1.08;letter-spacing:-.035em;font-weight:500;text-indent:2.2em}
.t-text{color:var(--mute);margin-top:22px;max-width:60ch;font-size:18px}
.t-section-head{display:flex;justify-content:space-between;align-items:baseline}
.t-count{font-family:var(--serif);font-style:italic;font-size:22px;color:var(--mute)}
.t-work{border-top:1px solid var(--ink)}
.t-work-row{border-bottom:1px solid var(--ink)}
.t-work-row summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:60px 1fr auto 40px;gap:20px;align-items:center;padding:26px 0;transition:padding .4s cubic-bezier(.2,.7,.2,1),color .3s}
.t-work-row summary::-webkit-details-marker{display:none}
.t-work-row summary:hover{padding-left:16px;color:var(--accent-ink)}
.t-work-idx{font-size:14px;color:var(--mute)}
.t-work-name{font-size:clamp(32px,4.6vw,68px);font-weight:600;letter-spacing:-.045em;line-height:1}
.t-work-meta{font-size:14px;color:var(--mute);text-align:right}
.t-plus{position:relative;width:26px;height:26px;justify-self:end}
.t-plus::before,.t-plus::after{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;background:currentColor;transition:transform .4s cubic-bezier(.2,.7,.2,1)}
.t-plus::after{transform:rotate(90deg)}
.t-work-row[open] .t-plus::after{transform:rotate(0)}
.t-work-row[open] .t-plus::before{transform:rotate(180deg)}
.t-work-body{display:grid;grid-template-columns:80px 1fr;padding:0 0 34px;column-gap:0}
.t-work-body>*{grid-column:2;max-width:70ch}
.t-work-row[open] .t-work-body{animation:t-open .5s cubic-bezier(.2,.7,.2,1)}
@keyframes t-open{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
.t-work-desc{font-size:26px;line-height:1.2}
.t-work-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;margin-top:20px;font-size:14px;color:var(--mute)}
.t-ulink{color:var(--ink);text-decoration:none;background:linear-gradient(currentColor,currentColor) 0 100%/100% 1.5px no-repeat;transition:background-size .4s cubic-bezier(.7,0,.2,1);padding-bottom:2px}
.t-ulink:hover{background-size:0 1.5px;background-position:100% 100%}
.t-list{list-style:none;margin-top:14px;display:grid;gap:9px}
.t-list li{padding-left:22px;position:relative}
.t-list li::before{content:"";position:absolute;left:0;top:.7em;width:10px;height:1.5px;background:var(--accent)}
.t-dim{color:var(--mute)}
.t-exp{border-top:1px solid var(--line)}
.t-exp-row{display:grid;grid-template-columns:1fr 3fr;gap:40px;padding:30px 0;border-bottom:1px solid var(--line);transition:background .3s}
.t-exp-when{font-size:24px;line-height:1.2;color:var(--mute)}
.t-exp-row:hover .t-exp-when{color:var(--accent-ink)}
.t-h3{font-size:clamp(24px,2.6vw,34px);font-weight:600;letter-spacing:-.035em;line-height:1.1}
.t-sub{color:var(--mute);margin-top:6px}
.t-band{margin-top:96px;background:var(--ink);color:var(--paper);overflow:hidden;white-space:nowrap;padding:26px 0;transform:rotate(-1.2deg) scale(1.02)}
.t-band-track{display:inline-flex;animation:t-slide 46s linear infinite reverse}
.t-band:hover .t-band-track{animation-play-state:paused}
.t-band-set{display:inline-flex}
.t-band-set>span{font-size:clamp(28px,3.4vw,48px);font-weight:600;letter-spacing:-.03em;padding:0 22px;display:inline-flex;align-items:center;gap:44px}
.t-band-set i{font-style:normal;color:var(--accent)}
.t-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:40px}
.t-colhead{font-size:22px;font-weight:600;letter-spacing:-.02em;border-bottom:1px solid var(--ink);padding-bottom:10px}
.t-contact{margin-top:120px;background:var(--ink);color:var(--paper);padding:96px 0 80px}
.t-contact-title{font-size:clamp(44px,7.6vw,124px);font-weight:600;letter-spacing:-.05em;line-height:.95}
.t-contact-title em{color:var(--accent)}
.t-contact-mail{display:inline-block;margin-top:40px;font-size:clamp(22px,3vw,40px);color:var(--paper);text-decoration:none;background:linear-gradient(var(--accent),var(--accent)) 0 100%/100% 2px no-repeat;padding-bottom:4px;transition:background-size .45s cubic-bezier(.7,0,.2,1),color .3s;word-break:break-word}
.t-contact-mail:hover{background-size:100% 100%;color:var(--ink)}
.t-contact-links{display:flex;flex-wrap:wrap;gap:12px;margin-top:36px}
.t-contact-links a{color:var(--paper);text-decoration:none;border:1px solid color-mix(in srgb,var(--paper) 35%,transparent);border-radius:999px;padding:10px 20px;font-size:15px;transition:background .25s,color .25s}
.t-contact-links a:hover{background:var(--paper);color:var(--ink)}
.t-foot{display:flex;justify-content:space-between;gap:12px;background:var(--ink);color:color-mix(in srgb,var(--paper) 60%,transparent);padding:22px 40px;font-size:13px;border-top:1px solid #2a2a28}
${motionCss(".t-statement,.t-work-row,.t-exp-row,.t-cols>div,.t-contact-title")}
@media (prefers-reduced-motion:reduce){.t-marquee-track,.t-band-track,.t-ring,.t-live{animation:none}}
@media (max-width:900px){.t-links{display:none}.t-pill{margin-left:auto}.t-about,.t-exp-row{grid-template-columns:1fr;gap:10px}.t-hero-meta{grid-template-columns:auto 1fr;gap:22px 24px}.t-hero-side{grid-column:1 / -1}.t-scroll{display:none}.t-sticker{width:132px;height:132px}.t-face{inset:20px;width:92px;height:92px}.t-ring text{font-size:12.5px}.t-work-row summary{grid-template-columns:36px 1fr 28px;gap:12px}.t-work-meta{display:none}.t-work-body{grid-template-columns:48px 1fr}}
@media (max-width:560px){.t-hero-meta{grid-template-columns:1fr}.t-sticker{width:150px;height:150px}.t-face{inset:22px;width:106px;height:106px}.t-facts{gap:22px}.t-facts dd{font-size:28px}.t-wrap{padding:0 18px}.t-nav{padding:14px 18px}.t-section{padding-top:64px}.t-work-body{grid-template-columns:0 1fr}.t-statement{text-indent:0}.t-foot{padding:18px}}
`;
