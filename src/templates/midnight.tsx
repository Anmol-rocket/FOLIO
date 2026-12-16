import {
  BASE_CSS,
  ProgressBar,
  motionCss,
  Icon,
  LinkIcon,
  aboutParagraphs,
  dateRange,
  displayUrl,
  ext,
  firstName,
  navItems,
  telHref,
  visibility,
  Avatar,
  highlights,
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * MIDNIGHT — a dark, developer-first portfolio with a terminal-flavoured hero,
 * numbered sections, a glowing timeline and mono accents.
 */
export function MidnightTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const nav = navItems(v);
  const handle = (firstName(p.name) || "me").toLowerCase();
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <div className="m-root">
      <ProgressBar />
      <div className="m-glow" aria-hidden="true" />
      <header className="m-nav">
        <div className="m-wrap m-nav-in">
          <a href="#top" className="m-logo">
            <span className="m-dot" />~/{handle}
          </a>
          <nav className="m-links" aria-label="Sections">
            {nav.map((x, i) => (
              <a key={x.id} href={`#${x.id}`}><span>{String(i + 1).padStart(2, "0")}.</span>{x.label}</a>
            ))}
          </nav>
        </div>
      </header>

      <main id="top" className="m-wrap">
        <section className={`m-hero${avatar ? " m-hero-split" : ""}`}>
          <div className="m-hero-copy">
            <p className="m-prompt rise"><span className="m-accent">❯</span> whoami</p>
            <h1 className="m-name rise rise-2">{p.name || "Hello, world."}</h1>
            {p.headline && <p className="m-headline rise rise-3">{p.headline}</p>}
            <div className="m-actions rise rise-4">
              {p.contact.email && <a className="m-btn m-btn-solid" href={`mailto:${p.contact.email}`}><Icon.mail size={16} /> Say hello</a>}
              {p.links.slice(0, 3).map((l) => (
                <a key={l.url} className="m-btn" href={l.url} {...ext}><LinkIcon kind={l.kind} size={16} /> {l.label}</a>
              ))}
            </div>
            {p.contact.location && <p className="m-loc rise rise-4"><Icon.pin size={14} /> {p.contact.location}</p>}
          </div>
          {avatar && (
            <figure className="m-window rise rise-3">
              <div className="m-window-bar" aria-hidden="true">
                <i /><i /><i />
                <span>~/{handle}/portrait.webp</span>
              </div>
              <div className={`m-window-art m-art-${avatar.shape}`}>
                <Avatar a={avatar} className="m-window-img" />
              </div>
              <figcaption className="m-json">
                <span className="m-j-p">{"{"}</span>
                {status && (
                  <span className="m-j-row">
                    <span className="m-j-k">&quot;{h.now ? "now" : status.lead.toLowerCase()}&quot;</span>: <span className="m-j-s">&quot;{[status.role, status.company].filter(Boolean).join(" @ ")}&quot;</span>,
                  </span>
                )}
                {h.topSkills.length > 0 && (
                  <span className="m-j-row">
                    <span className="m-j-k">&quot;stack&quot;</span>: [{h.topSkills.slice(0, 3).map((x, i) => <span key={x}>{i > 0 && ", "}<span className="m-j-s">&quot;{x}&quot;</span></span>)}],
                  </span>
                )}
                {h.projects > 0 && (
                  <span className="m-j-row">
                    <span className="m-j-k">&quot;shipped&quot;</span>: <span className="m-j-n">{h.projects}</span>
                    {(h.years || h.internships) ? "," : ""}
                  </span>
                )}
                {h.years ? (
                  <span className="m-j-row"><span className="m-j-k">&quot;years&quot;</span>: <span className="m-j-n">{h.years}</span></span>
                ) : h.internships ? (
                  <span className="m-j-row"><span className="m-j-k">&quot;internships&quot;</span>: <span className="m-j-n">{h.internships}</span></span>
                ) : null}
                <span className="m-j-p">{"}"}</span>
              </figcaption>
            </figure>
          )}
        </section>

        {v.about && (
          <section id="about" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> About</h2>
            <div className="m-prose">{aboutParagraphs(p.about).map((t, i) => <p key={i}>{t}</p>)}</div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> Experience</h2>
            <ol className="m-timeline">
              {p.experience.map((e, i) => (
                <li key={i} className="m-tl-item">
                  <div className="m-tl-date">{dateRange(e.startDate, e.endDate)}</div>
                  <div className="m-panel">
                    <h3 className="m-h3">
                      {e.role || e.company}
                      {e.role && e.company && <span className="m-at"> @ {e.company}</span>}
                    </h3>
                    <p className="m-sub">
                      {[e.location, e.type === "internship" ? "Internship" : ""].filter(Boolean).join("  ·  ")}
                    </p>
                    {e.bullets.length > 0 && <ul className="m-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> Projects</h2>
            <div className="m-grid">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <article key={i} className="m-panel m-project">
                  <div className="m-project-top">
                    <span className="m-folder"><Icon.code size={20} /></span>
                    {x.link && <a href={x.link} {...ext} aria-label={`Open ${x.name}`} className="m-ext"><Icon.arrow size={18} /></a>}
                  </div>
                  <h3 className="m-h3">{x.name}</h3>
                  {x.description && <p className="m-sub m-sub-strong">{x.description}</p>}
                  {x.bullets.length > 0 && <ul className="m-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  {x.tech.length > 0 && <p className="m-tech">{x.tech.map((t) => <span key={t}>{t}</span>)}</p>}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && (
          <section id="skills" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> Skills</h2>
            <div className="m-skills">
              {p.skills.map((g, i) => (
                <div key={i} className="m-skill-row">
                  <div className="m-skill-cat">{g.category ? `${g.category.toLowerCase().replace(/\s+/g, "_")}` : "stack"}<span>:</span></div>
                  <div className="m-tags">{g.items.map((s) => <span key={s} className="m-tag">{s}</span>)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> Education</h2>
            <div className="m-grid">
              {p.education.map((e, i) => (
                <article key={i} className="m-panel">
                  <p className="m-kicker">{dateRange(e.startDate, e.endDate)}</p>
                  <h3 className="m-h3">{e.institution || e.degree}</h3>
                  {e.institution && e.degree && <p className="m-sub m-sub-strong">{e.degree}</p>}
                  <p className="m-sub">{[e.location, e.grade].filter(Boolean).join("  ·  ")}</p>
                  {e.details.length > 0 && <ul className="m-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {(v.certifications || v.achievements || v.extras) && (
          <section id="more" className="m-section">
            <h2 className="m-h2"><span>{num()}.</span> Highlights</h2>
            <div className="m-grid">
              {v.certifications && (
                <article className="m-panel">
                  <p className="m-kicker">certifications</p>
                  <ul className="m-list">
                    {p.certifications.map((c, i) => (
                      <li key={i}>
                        {c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}
                        {(c.issuer || c.date) && <span className="m-dim"> — {[c.issuer, c.date].filter(Boolean).join(", ")}</span>}
                      </li>
                    ))}
                  </ul>
                </article>
              )}
              {v.achievements && (
                <article className="m-panel">
                  <p className="m-kicker">achievements</p>
                  <ul className="m-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </article>
              )}
              {v.extras &&
                p.extras.map((x, i) => (
                  <article key={i} className="m-panel">
                    <p className="m-kicker">{x.title.toLowerCase()}</p>
                    <ul className="m-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                  </article>
                ))}
            </div>
          </section>
        )}

        {v.contact && (
          <section id="contact" className="m-section">
            <div className="m-terminal">
              <div className="m-term-bar"><i /><i /><i /><span>contact.sh</span></div>
              <div className="m-term-body">
                <p><span className="m-accent">❯</span> ./contact --{handle}</p>
                <h2 className="m-cta">Let&rsquo;s build something.</h2>
                <div className="m-term-links">
                  {p.contact.email && <a href={`mailto:${p.contact.email}`}><span>email</span>{p.contact.email}</a>}
                  {p.contact.phone && <a href={telHref(p.contact.phone)}><span>phone</span>{p.contact.phone}</a>}
                  {p.links.map((l) => (
                    <a key={l.url} href={l.url} {...ext}><span>{l.kind === "portfolio" ? "web" : l.kind}</span>{displayUrl(l.url)}</a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="m-footer m-wrap">
        <span>{p.name}</span>
        <span>folio by work2hire · {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}

export const midnightCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--bg:#07080c;--panel:#0e1017;--line:#1c2030;--text:#e7e9f0;--dim:#8a90a6;--mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
body{background:var(--bg);color:var(--text);font-family:"Inter",system-ui,sans-serif;font-size:16px;line-height:1.6}
::selection{background:var(--accent);color:#000}
.m-root{position:relative;overflow:hidden;min-height:100vh}
.m-glow{position:absolute;inset:-200px -200px auto auto;width:820px;height:820px;background:radial-gradient(closest-side,color-mix(in srgb,var(--accent) 32%,transparent),transparent);filter:blur(40px);pointer-events:none;opacity:.7}
.m-wrap{max-width:1080px;margin:0 auto;padding:0 28px;position:relative}
.m-nav{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 78%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.m-nav-in{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.m-logo{font-family:var(--mono);font-weight:600;text-decoration:none;display:flex;align-items:center;gap:10px;font-size:15px}
.m-dot{width:10px;height:10px;border-radius:50%;background:var(--accent);box-shadow:0 0 14px var(--accent)}
.m-links{display:flex;gap:22px;font-family:var(--mono);font-size:13px;overflow-x:auto;scrollbar-width:none}
.m-links a{text-decoration:none;color:var(--dim);white-space:nowrap;transition:color .2s}
.m-links a:hover{color:var(--text)}
.m-links span{color:var(--accent);margin-right:4px}
.m-hero{padding:120px 0 80px;max-width:860px}
.m-hero-split .m-name{font-size:clamp(44px,6.2vw,84px)}
.m-hero-split{max-width:none;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:56px;align-items:center;padding-top:96px}
.m-window{margin:0;border:1px solid var(--line);border-radius:18px;background:var(--panel);overflow:hidden;box-shadow:0 40px 90px -40px color-mix(in srgb,var(--accent) 55%,transparent),0 0 0 1px rgba(255,255,255,.02) inset;transition:transform .5s cubic-bezier(.2,.7,.2,1),border-color .3s}
.m-window:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--accent) 50%,var(--line))}
.m-window-bar{display:flex;align-items:center;gap:7px;padding:11px 14px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--dim)}
.m-window-bar i{width:10px;height:10px;border-radius:50%;background:#2a2d38}
.m-window-bar i:first-child{background:color-mix(in srgb,var(--accent) 80%,#fff)}
.m-window-bar span{margin-left:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.m-window-art{aspect-ratio:4/3;overflow:hidden;position:relative}
.m-window-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,var(--panel));pointer-events:none}
.m-window-img{width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.m-art-circle,.m-art-cutout,.m-art-ink{display:grid;place-items:center;background:radial-gradient(closest-side,color-mix(in srgb,var(--accent) 30%,transparent),transparent)}
.m-art-circle .m-window-img{width:62%;height:auto;aspect-ratio:1;border-radius:50%}
.m-art-cutout .m-window-img,.m-art-ink .m-window-img{object-fit:contain;object-position:50% 100%;padding:24px 24px 0}
.m-art-ink .m-window-img{filter:invert(1)}
.m-json{display:grid;gap:2px;padding:4px 22px 20px;font-family:var(--mono);font-size:13px;line-height:1.6;color:var(--dim);margin-top:-28px;position:relative}
.m-j-row{padding-left:18px;overflow-wrap:anywhere}
.m-j-k{color:color-mix(in srgb,var(--accent) 75%,#fff)}
.m-j-s{color:#d7dcea}
.m-j-n{color:#fbbf24}
.m-prompt{font-family:var(--mono);color:var(--dim);font-size:15px;margin-bottom:18px}
.m-accent{color:var(--accent)}
.m-name{font-size:clamp(44px,8vw,92px);line-height:1;font-weight:800;letter-spacing:-.04em;background:linear-gradient(180deg,#fff 30%,color-mix(in srgb,var(--accent) 55%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:6px}
.m-headline{font-size:clamp(20px,2.6vw,28px);color:var(--text);margin-top:18px;font-weight:500}
.m-intro{color:var(--dim);font-size:18px;margin-top:20px;max-width:680px}
.m-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.m-btn{display:inline-flex;align-items:center;gap:8px;padding:11px 20px;border-radius:100px;border:1px solid var(--line);background:var(--panel);text-decoration:none;font-size:14px;font-weight:600;transition:border-color .2s,transform .15s}
.m-btn:hover{border-color:var(--accent);transform:translateY(-1px)}
.m-btn-solid{background:var(--accent);border-color:var(--accent);color:#06070a}
.m-loc{display:flex;align-items:center;gap:8px;color:var(--dim);font-family:var(--mono);font-size:13px;margin-top:26px}
.m-section{padding:72px 0 8px}
.m-h2{font-size:28px;font-weight:700;letter-spacing:-.02em;display:flex;align-items:center;gap:12px;margin-bottom:32px}
.m-h2 span{font-family:var(--mono);color:var(--accent);font-size:18px;font-weight:500}
.m-h2::after{content:"";flex:1;height:1px;background:var(--line);margin-left:12px;max-width:320px}
.m-h3{font-size:19px;font-weight:700;line-height:1.35}
.m-at{color:var(--accent)}
.m-sub{color:var(--dim);font-size:14px;margin-top:4px;font-family:var(--mono)}
.m-sub-strong{color:var(--text);font-family:inherit;font-size:15px}
.m-prose p{color:var(--dim);font-size:17px;max-width:760px}.m-prose p+p{margin-top:14px}
.m-timeline{list-style:none;margin:0;padding:0;position:relative}
.m-timeline::before{content:"";position:absolute;left:170px;top:8px;bottom:8px;width:1px;background:linear-gradient(var(--accent),var(--line))}
.m-tl-item{display:grid;grid-template-columns:150px 1fr;gap:40px;padding-bottom:22px;position:relative}
.m-tl-item::before{content:"";position:absolute;left:165px;top:26px;width:11px;height:11px;border-radius:50%;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 12px var(--accent)}
.m-tl-date{font-family:var(--mono);font-size:13px;color:var(--dim);padding-top:20px;text-align:right}
.m-panel{background:linear-gradient(180deg,color-mix(in srgb,var(--panel) 92%,var(--accent)),var(--panel));border:1px solid var(--line);border-radius:20px;padding:24px 26px;transition:border-color .25s,transform .25s}
.m-panel:hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}
.m-list{list-style:none;margin-top:14px;display:grid;gap:9px}
.m-list li{position:relative;padding-left:22px;color:var(--dim);font-size:15px}
.m-list li::before{content:"▹";position:absolute;left:0;color:var(--accent)}
.m-list a{color:var(--text)}
.m-dim{color:var(--dim)}
.m-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.m-project{display:flex;flex-direction:column}
.m-project:hover{transform:translateY(-3px)}
.m-project-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.m-folder{color:var(--accent)}
.m-ext{color:var(--dim)}.m-ext:hover{color:var(--accent)}
.m-tech{font-family:var(--mono);font-size:12.5px;color:var(--accent);margin-top:auto;padding-top:18px;display:flex;flex-wrap:wrap;gap:4px 14px}
.m-skills{display:grid;gap:14px;font-family:var(--mono)}
.m-skill-row{display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start;border-bottom:1px dashed var(--line);padding-bottom:14px}
.m-skill-cat{color:var(--accent);font-size:14px;padding-top:5px}.m-skill-cat span{color:var(--dim)}
.m-tags{display:flex;flex-wrap:wrap;gap:8px}
.m-tag{padding:5px 12px;border-radius:8px;background:var(--panel);border:1px solid var(--line);font-size:13px}
.m-kicker{font-family:var(--mono);color:var(--accent);font-size:12.5px;margin-bottom:8px}
.m-terminal{border:1px solid var(--line);border-radius:20px;overflow:hidden;background:var(--panel);box-shadow:0 40px 120px -40px color-mix(in srgb,var(--accent) 55%,transparent)}
.m-term-bar{display:flex;align-items:center;gap:8px;padding:14px 18px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--dim)}
.m-term-bar i{width:11px;height:11px;border-radius:50%;background:#2a2f40}.m-term-bar i:first-child{background:#ff5f57}.m-term-bar i:nth-child(2){background:#febc2e}.m-term-bar i:nth-child(3){background:#28c840}
.m-term-bar span{margin-left:8px}
.m-term-body{padding:36px;font-family:var(--mono)}
.m-term-body>p{color:var(--dim);font-size:14px}
.m-cta{font-family:"Inter",sans-serif;font-size:clamp(30px,5vw,48px);letter-spacing:-.03em;margin:12px 0 26px;font-weight:800}
.m-term-links{display:grid;gap:10px}
.m-term-links a{display:flex;gap:16px;text-decoration:none;font-size:14px;word-break:break-all;transition:color .2s}
.m-term-links a:hover{color:var(--accent)}
.m-term-links span{color:var(--accent);min-width:90px}
.m-footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:56px;padding-bottom:40px;font-family:var(--mono);font-size:12.5px;color:var(--dim)}
@media (max-width:980px){.m-hero-split{grid-template-columns:1fr;gap:40px}.m-window{max-width:460px}}
@media (max-width:860px){.m-links{display:none}.m-hero{padding:72px 0 48px}.m-grid{grid-template-columns:1fr}.m-timeline::before{left:5px}.m-tl-item{grid-template-columns:1fr;gap:8px;padding-left:28px}.m-tl-item::before{left:0;top:4px}.m-tl-date{text-align:left;padding-top:0}.m-skill-row{grid-template-columns:1fr;gap:8px}.m-term-body{padding:24px}.m-term-links a{flex-direction:column;gap:0}}
@media (max-width:480px){.m-wrap{padding:0 18px}.m-h2::after{display:none}}
.m-tag{transition:border-color .2s,color .2s}.m-tag:hover{border-color:var(--accent);color:var(--accent)}
.m-tl-item:hover::before{background:var(--accent)}
.m-term-links a span{transition:letter-spacing .25s}.m-term-links a:hover span{letter-spacing:.08em}
${motionCss(".m-h2,.m-prose,.m-panel,.m-skill-row,.m-terminal")}
`;
