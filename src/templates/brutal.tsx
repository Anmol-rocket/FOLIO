import {
  BASE_CSS,
  Icon,
  LinkIcon,
  ProgressBar,
  aboutParagraphs,
  allSkills,
  dateRange,
  displayUrl,
  ext,
  motionCss,
  navItems,
  telHref,
  visibility,
  Avatar,
  highlights,
  keyFacts,
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * BRUTAL — neo-brutalist: thick borders, hard offset shadows, flat colour,
 * sticker labels and buttons that physically "press" when clicked.
 */
export function BrutalTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const facts = keyFacts(p, v, 3, h);
  const nav = navItems(v);
  const skills = allSkills(p);
  const ticker = skills.length >= 4 ? skills.slice(0, 14) : [];

  return (
    <div className="r-root">
      <ProgressBar />
      <header className="r-nav">
        <a href="#top" className="r-logo">{p.name || "Portfolio"}</a>
        <nav className="r-links" aria-label="Sections">
          {nav.map((n) => <a key={n.id} href={`#${n.id}`} className="r-link">{n.label}</a>)}
        </nav>
      </header>

      {ticker.length > 0 && (
        <div className="r-ticker" aria-hidden="true">
          <div className="r-ticker-track">
            {[0, 1].map((k) => (
              <span key={k} className="r-ticker-set">
                {ticker.map((s) => <span key={s}>{s} ✶</span>)}
              </span>
            ))}
          </div>
        </div>
      )}

      <main id="top" className="r-wrap">
        <section className={`r-hero${avatar ? " r-hero-split" : ""}`}>
          <div className="r-card r-hero-card rise">
            {p.contact.location && <span className="r-tag r-tag-float">{p.contact.location}</span>}
            <h1 className="r-name">{p.name || "Hello!"}</h1>
            {p.headline && <p className="r-headline"><mark>{p.headline}</mark></p>}
            <div className="r-actions">
              {p.contact.email && <a className="r-btn r-btn-accent" href={`mailto:${p.contact.email}`}><Icon.mail size={18} /> Email me</a>}
              {p.links.slice(0, 2).map((l) => (
                <a key={l.url} className="r-btn" href={l.url} {...ext}><LinkIcon kind={l.kind} size={18} /> {l.label}</a>
              ))}
            </div>
            {facts.length > 0 && (
              <dl className="r-facts">
                {facts.map((f, i) => (
                  <div key={f.label} className={`r-fact r-fact-${i}`}><dd>{f.value}</dd><dt>{f.label}</dt></div>
                ))}
              </dl>
            )}
          </div>
          {avatar && (
            <figure className={`r-card r-portrait r-portrait-${avatar.shape} rise rise-2`}>
              <Avatar a={avatar} className="r-portrait-img" />
              {status && (
                <figcaption className="r-tag r-portrait-tag">
                  {status.lead === "Studying at" ? "Student" : status.lead} @ {status.company || status.role}
                </figcaption>
              )}
            </figure>
          )}
        </section>

        {v.about && (
          <section id="about" className="r-section">
            <h2 className="r-h2"><span>About</span></h2>
            <div className="r-card r-about">{aboutParagraphs(p.about).map((t, i) => <p key={i}>{t}</p>)}</div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="r-section">
            <h2 className="r-h2"><span>Experience</span></h2>
            <div className="r-stack">
              {p.experience.map((e, i) => (
                <article key={i} className="r-card r-hover">
                  <div className="r-head">
                    <div>
                      <h3 className="r-h3">{e.role || e.company}</h3>
                      <p className="r-sub">{[e.role ? e.company : "", e.location].filter(Boolean).join(" / ")}</p>
                    </div>
                    <div className="r-tags">
                      {e.type === "internship" && <span className="r-tag r-tag-accent">Internship</span>}
                      {dateRange(e.startDate, e.endDate) && <span className="r-tag">{dateRange(e.startDate, e.endDate)}</span>}
                    </div>
                  </div>
                  {e.bullets.length > 0 && <ul className="r-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="r-section">
            <h2 className="r-h2"><span>Projects</span></h2>
            <div className="r-grid">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <article key={i} className={`r-card r-hover r-project r-tone-${i % 3}`}>
                  <div className="r-project-top">
                    <span className="r-num">#{String(i + 1).padStart(2, "0")}</span>
                    {x.link && <a className="r-btn r-btn-sm" href={x.link} {...ext}>Open <Icon.arrow size={14} /></a>}
                  </div>
                  <h3 className="r-h3 r-ptitle">{x.name}</h3>
                  {x.description && <p className="r-sub">{x.description}</p>}
                  {x.bullets.length > 0 && <ul className="r-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  {x.tech.length > 0 && <div className="r-chips">{x.tech.map((t) => <span key={t} className="r-chip">{t}</span>)}</div>}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && (
          <section id="skills" className="r-section">
            <h2 className="r-h2"><span>Skills</span></h2>
            <div className="r-card">
              {p.skills.map((g, i) => (
                <div key={i} className="r-skill-group">
                  {g.category && <h3 className="r-mini">{g.category}</h3>}
                  <div className="r-chips">{g.items.map((s) => <span key={s} className="r-chip r-chip-lg">{s}</span>)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="r-section">
            <h2 className="r-h2"><span>Education</span></h2>
            <div className="r-grid">
              {p.education.map((e, i) => (
                <article key={i} className="r-card r-hover">
                  <h3 className="r-h3">{e.institution || e.degree}</h3>
                  {e.institution && e.degree && <p className="r-sub">{e.degree}</p>}
                  <div className="r-tags r-tags-left">
                    {dateRange(e.startDate, e.endDate) && <span className="r-tag">{dateRange(e.startDate, e.endDate)}</span>}
                    {e.grade && <span className="r-tag r-tag-accent">{e.grade}</span>}
                    {e.location && <span className="r-tag">{e.location}</span>}
                  </div>
                  {e.details.length > 0 && <ul className="r-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {(v.certifications || v.achievements || v.extras) && (
          <section className="r-section">
            <h2 className="r-h2"><span>Extras</span></h2>
            <div className="r-grid">
              {v.certifications && (
                <article className="r-card">
                  <h3 className="r-mini">Certifications</h3>
                  <ul className="r-list">
                    {p.certifications.map((c, i) => (
                      <li key={i}>
                        <b>{c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}</b>
                        {(c.issuer || c.date) && <> · {[c.issuer, c.date].filter(Boolean).join(", ")}</>}
                      </li>
                    ))}
                  </ul>
                </article>
              )}
              {v.achievements && (
                <article className="r-card r-tone-1">
                  <h3 className="r-mini">Achievements</h3>
                  <ul className="r-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </article>
              )}
              {v.extras &&
                p.extras.map((x, i) => (
                  <article key={i} className="r-card">
                    <h3 className="r-mini">{x.title}</h3>
                    <ul className="r-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                  </article>
                ))}
            </div>
          </section>
        )}

        {v.contact && (
          <section id="contact" className="r-section">
            <div className="r-card r-contact">
              <h2 className="r-contact-title">Let&rsquo;s talk.</h2>
              <div className="r-actions">
                {p.contact.email && <a className="r-btn r-btn-accent" href={`mailto:${p.contact.email}`}><Icon.mail size={18} /> {p.contact.email}</a>}
                {p.contact.phone && <a className="r-btn" href={telHref(p.contact.phone)}><Icon.phone size={18} /> {p.contact.phone}</a>}
                {p.links.map((l) => (
                  <a key={l.url} className="r-btn" href={l.url} {...ext}><LinkIcon kind={l.kind} size={18} /> {l.kind === "portfolio" ? displayUrl(l.url) : l.label}</a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="r-foot">
        <span>{p.name}</span>
        <span>Made with Folio by Work2Hire</span>
      </footer>
    </div>
  );
}

export const brutalCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--ink:#0d0d0d;--paper:#fbf7ee;--card:#fff;--b:3px solid #0d0d0d;--sh:6px 6px 0 #0d0d0d;--mono:"Space Mono",ui-monospace,Menlo,monospace;--display:"Archivo","Arial Black",sans-serif}
body{background:var(--paper);color:var(--ink);font-family:var(--mono);font-size:15px;line-height:1.6;background-image:radial-gradient(#0d0d0d22 1px,transparent 1px);background-size:22px 22px}
::selection{background:var(--accent);color:var(--ink)}
.r-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.r-nav{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 24px;border-bottom:var(--b);background:var(--card);position:sticky;top:0;z-index:20}
.r-logo{font-family:var(--display);font-weight:900;font-stretch:125%;text-transform:uppercase;text-decoration:none;font-size:18px;letter-spacing:-.01em}
.r-links{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
.r-link{text-decoration:none;font-size:13px;font-weight:700;padding:6px 12px;border:2px solid transparent;border-radius:999px;white-space:nowrap;transition:border-color .15s,background .15s}
.r-link:hover{border-color:var(--ink);background:var(--accent)}
.r-ticker{border-bottom:var(--b);background:var(--accent);overflow:hidden;white-space:nowrap;font-weight:700;font-size:14px;text-transform:uppercase}
.r-ticker-track{display:inline-flex;animation:ticker 28s linear infinite}
.r-ticker:hover .r-ticker-track{animation-play-state:paused}
.r-ticker-set{display:inline-flex;gap:28px;padding:10px 14px}
@keyframes ticker{to{transform:translateX(-50%)}}
.r-hero{padding:56px 0 24px}
.r-hero-split{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:28px;align-items:stretch}
.r-hero-split .r-name{font-size:clamp(44px,6.4vw,96px)}
.r-card.r-portrait{margin:0;padding:16px;overflow:visible;display:grid;grid-template-columns:minmax(0,1fr);min-width:0;min-height:360px}
.r-portrait-img{width:100%;height:100%;border-radius:8px;border:2px solid var(--ink);object-fit:cover;object-position:50% 22%;transition:transform .2s}
.r-portrait-cutout .r-portrait-img,.r-portrait-ink .r-portrait-img{object-fit:contain;object-position:50% 100%;padding:28px 14px 0}
.r-portrait-circle{place-items:center}.r-portrait-circle .r-portrait-img{width:78%;height:auto;aspect-ratio:1;border-radius:50%;border:var(--b)}
.r-portrait-tag{position:absolute;left:-14px;bottom:22px;transform:rotate(-4deg);background:var(--accent);font-size:13px;padding:6px 14px;box-shadow:3px 3px 0 var(--ink);max-width:calc(100% + 8px);overflow:hidden;text-overflow:ellipsis}
.r-portrait:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--ink)}
.r-portrait{transition:transform .15s,box-shadow .15s}
.r-facts{display:flex;flex-wrap:wrap;gap:12px;margin:30px 0 0}
.r-fact{display:flex;align-items:baseline;gap:8px;border:var(--b);border-radius:10px;padding:8px 14px;background:var(--card)}
.r-fact dd{margin:0;font-family:var(--display);font-weight:900;font-stretch:125%;font-size:26px;line-height:1}
.r-fact dt{font-size:12px;font-weight:700;text-transform:uppercase}
.r-fact-0{background:var(--accent)}
.r-card{background:var(--card);border:var(--b);border-radius:14px;box-shadow:var(--sh);padding:28px;position:relative}
.r-hover{transition:transform .15s ease,box-shadow .15s ease}
.r-hover:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--ink)}
.r-hero-card{padding:56px 44px 44px}
.r-tag-float{position:absolute;top:-16px;right:28px;transform:rotate(3deg);background:var(--accent)}
.r-name{font-family:var(--display);font-weight:900;font-stretch:125%;text-transform:uppercase;font-size:clamp(44px,8.4vw,112px);line-height:.88;letter-spacing:-.03em}
.r-headline{margin-top:22px;font-size:clamp(16px,2vw,21px);font-weight:700}
.r-headline mark{background:var(--accent);color:var(--ink);padding:2px 8px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.r-actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:30px}
.r-btn{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-weight:700;font-size:14px;text-decoration:none;background:var(--card);border:var(--b);border-radius:10px;padding:11px 18px;box-shadow:4px 4px 0 var(--ink);transition:transform .1s,box-shadow .1s,background .15s}
.r-btn:hover{background:var(--accent)}
.r-btn:active{transform:translate(4px,4px);box-shadow:0 0 0 var(--ink)}
.r-btn-accent{background:var(--accent)}.r-btn-accent:hover{background:var(--card)}
.r-btn-sm{padding:6px 12px;font-size:12px;box-shadow:3px 3px 0 var(--ink)}
.r-section{padding-top:48px}
.r-h2{margin-bottom:20px}
.r-h2 span{display:inline-block;font-family:var(--display);font-weight:900;font-stretch:125%;text-transform:uppercase;font-size:clamp(26px,3.6vw,40px);background:var(--ink);color:var(--paper);padding:4px 14px;transform:rotate(-1.5deg);border-radius:6px}
.r-about p{font-size:clamp(16px,1.8vw,19px);line-height:1.7}
.r-about p+p{margin-top:12px}
.r-stack{display:grid;gap:22px}
.r-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.r-head{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.r-h3{font-family:var(--display);font-weight:800;font-stretch:112%;font-size:22px;line-height:1.2;letter-spacing:-.01em}
.r-sub{font-size:14px;margin-top:4px;opacity:.8}
.r-tags{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;justify-content:flex-end}
.r-tags-left{justify-content:flex-start;margin-top:14px}
.r-tag{display:inline-block;font-size:12px;font-weight:700;border:2px solid var(--ink);border-radius:999px;padding:3px 10px;background:var(--card);white-space:nowrap}
.r-tag-accent{background:var(--accent)}
.r-list{list-style:none;margin-top:14px;display:grid;gap:8px}
.r-list li{padding-left:22px;position:relative;font-size:14px}
.r-list li::before{content:"→";position:absolute;left:0;font-weight:700}
.r-list a{text-decoration-thickness:2px;text-decoration-color:var(--accent)}
.r-project{display:flex;flex-direction:column}
.r-tone-1{background:color-mix(in srgb,var(--accent) 35%,#fff)}
.r-tone-2{background:#e9e6ff}
.r-project-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.r-num{font-weight:700;font-size:13px;border:2px solid var(--ink);padding:2px 8px;border-radius:6px;background:var(--card)}
.r-ptitle{font-size:26px}
.r-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:16px}
.r-chip{font-size:12px;font-weight:700;border:2px solid var(--ink);border-radius:8px;padding:3px 9px;background:var(--card);transition:transform .15s,background .15s}
.r-chip-lg{font-size:14px;padding:6px 12px}
.r-chip:nth-child(3n+1){transform:rotate(-1.5deg)}.r-chip:nth-child(3n+2){transform:rotate(1deg)}
.r-chip:hover{transform:rotate(0) scale(1.08);background:var(--accent)}
.r-skill-group+.r-skill-group{margin-top:22px;padding-top:22px;border-top:2px dashed var(--ink)}
.r-mini{font-family:var(--display);font-weight:800;font-stretch:112%;font-size:16px;text-transform:uppercase;margin-bottom:12px}
.r-contact{background:var(--accent);text-align:left;padding:48px 44px}
.r-contact-title{font-family:var(--display);font-weight:900;font-stretch:125%;text-transform:uppercase;font-size:clamp(40px,7vw,88px);line-height:.9}
.r-foot{display:flex;justify-content:space-between;gap:12px;max-width:1120px;margin:0 auto;padding:40px 24px;font-size:12px;font-weight:700;text-transform:uppercase}
${motionCss(".r-section .r-card,.r-h2")}
@media (prefers-reduced-motion:reduce){.r-ticker-track{animation:none}}
@media (max-width:900px){.r-hero-split{grid-template-columns:minmax(0,1fr)}.r-card.r-portrait{min-height:0;aspect-ratio:4/3;max-width:420px}.r-portrait-tag{left:-8px}}
@media (max-width:760px){.r-links{display:none}.r-grid{grid-template-columns:1fr}.r-hero-card{padding:40px 22px 26px}.r-card{padding:22px;box-shadow:4px 4px 0 var(--ink)}.r-contact{padding:32px 22px}.r-tags{justify-content:flex-start}.r-btn{word-break:break-all}}
`;
