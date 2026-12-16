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
  initials,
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
 * CANVAS — a confident product-merchandising look: stark white canvas,
 * 32px rounded showcase cards, pill buttons and a dual-CTA hero.
 */
export function CanvasTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const nav = navItems(v);
  const h = highlights(p);
  const status = statusLine(h);
  const nums = keyFacts(p, v, 3, h);
  const primaryLink = p.links[0];

  return (
    <div className="c-root">
      <ProgressBar />
      <header className="c-nav">
        <div className="c-wrap c-nav-in">
          <a href="#top" className="c-brand">
            <span className="c-mark">{initials(p.name)}</span>
            <span>{p.name || "Portfolio"}</span>
          </a>
          {nav.length > 0 && (
            <nav className="c-tabs" aria-label="Sections">
              {nav.filter((n) => n.id !== "contact").map((n) => (
                <a key={n.id} href={`#${n.id}`} className="c-tab">{n.label}</a>
              ))}
            </nav>
          )}
          {v.contact && <a href="#contact" className="c-btn c-btn-ink c-btn-sm">Contact</a>}
        </div>
      </header>

      <main id="top">
        <section className="c-wrap">
          <div className="c-hero">
            <div className="c-hero-copy">
              {p.contact.location && (
                <span className="c-chip rise"><Icon.pin size={14} /> {p.contact.location}</span>
              )}
              <h1 className="c-display rise rise-2">
                {p.name ? <>Hi, I&rsquo;m {p.name}.</> : "Hello."}
              </h1>
              {p.headline && <p className="c-subtitle rise rise-3">{p.headline}</p>}
              <div className="c-cta rise rise-4">
                {v.contact && (
                  <a className="c-btn c-btn-ink" href={p.contact.email ? `mailto:${p.contact.email}` : "#contact"}>
                    Get in touch
                  </a>
                )}
                {v.projects ? (
                  <a className="c-btn c-btn-outline" href="#projects">View projects</a>
                ) : v.experience ? (
                  <a className="c-btn c-btn-outline" href="#experience">View experience</a>
                ) : null}
              </div>
            </div>
            <div className="c-hero-art">
              {avatar ? (
                <figure className={`c-portrait c-portrait-${avatar.shape}`}>
                  <Avatar a={avatar} className="c-portrait-img" />
                </figure>
              ) : (
                <div className="c-orb" aria-hidden="true">{initials(p.name)}</div>
              )}
              {status && (
                <p className="c-float c-float-a">
                  {h.now && <span className="c-live" aria-hidden="true" />}
                  <span><small>{status.lead}</small>{[status.role, status.company].filter(Boolean).join(" · ")}</span>
                </p>
              )}
              {h.topSkills.length > 0 && <p className="c-float c-float-b">{h.topSkills.slice(0, 3).join(" · ")}</p>}
              {primaryLink && !status && (
                <p className="c-float c-float-a"><LinkIcon kind={primaryLink.kind} size={16} /> {primaryLink.label}</p>
              )}
            </div>
          </div>
          {nums.length > 0 && (
            <div className="c-stats">
              {nums.map((s) => (
                <div key={s.label} className="c-stat"><strong>{s.value}</strong><span>{s.label}</span></div>
              ))}
            </div>
          )}
        </section>

        {v.about && (
          <section id="about" className="c-wrap c-section">
            <div className="c-split">
              <h2 className="c-h2">About me</h2>
              <div className="c-prose">{aboutParagraphs(p.about).map((t, i) => <p key={i}>{t}</p>)}</div>
            </div>
          </section>
        )}

        {v.experience && (
          <section id="experience" className="c-wrap c-section">
            <h2 className="c-h2">Experience</h2>
            <div className="c-stack">
              {p.experience.map((e, i) => (
                <article key={i} className="c-card c-exp">
                  <div className="c-exp-head">
                    <div>
                      <h3 className="c-h3">{e.role || e.company}</h3>
                      <p className="c-meta">
                        {e.role && e.company && <strong>{e.company}</strong>}
                        {e.location && <span>{e.location}</span>}
                      </p>
                    </div>
                    <div className="c-badges">
                      {e.type === "internship" && <span className="c-badge c-badge-soft">Internship</span>}
                      {dateRange(e.startDate, e.endDate) && <span className="c-badge">{dateRange(e.startDate, e.endDate)}</span>}
                    </div>
                  </div>
                  {e.bullets.length > 0 && (
                    <ul className="c-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {v.projects && (
          <section id="projects" className="c-wrap c-section">
            <h2 className="c-h2">Featured projects</h2>
            <div className="c-grid2">
              {p.projects.filter((x) => x.name).map((x, i) => (
                <article key={i} className="c-card c-project">
                  <div className="c-project-art" aria-hidden="true">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <b>{x.name.charAt(0)}</b>
                  </div>
                  <div className="c-project-body">
                    <h3 className="c-h3">{x.name}</h3>
                    {x.description && <p className="c-lead">{x.description}</p>}
                    {x.bullets.length > 0 && <ul className="c-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                    {x.tech.length > 0 && (
                      <div className="c-chips">{x.tech.map((t) => <span key={t} className="c-pill">{t}</span>)}</div>
                    )}
                    <div className="c-project-foot">
                      {x.date && <span className="c-meta">{x.date}</span>}
                      {x.link && (
                        <a className="c-btn c-btn-ghost c-btn-sm" href={x.link} {...ext}>
                          View project <Icon.arrow size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {v.skills && (
          <section id="skills" className="c-wrap c-section">
            <h2 className="c-h2">Skills</h2>
            <div className="c-skill-grid">
              {p.skills.map((g, i) => (
                <div key={i} className="c-card c-tile">
                  {g.category && <h3 className="c-tile-title">{g.category}</h3>}
                  <div className="c-chips">{g.items.map((s) => <span key={s} className="c-pill">{s}</span>)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {v.education && (
          <section id="education" className="c-wrap c-section">
            <h2 className="c-h2">Education</h2>
            <div className="c-grid2">
              {p.education.map((e, i) => (
                <article key={i} className="c-soft">
                  <span className="c-icon"><Icon.cap size={20} /></span>
                  <h3 className="c-h3">{e.institution || e.degree}</h3>
                  {e.institution && e.degree && <p className="c-lead">{e.degree}</p>}
                  <p className="c-meta">
                    {dateRange(e.startDate, e.endDate) && <span>{dateRange(e.startDate, e.endDate)}</span>}
                    {e.location && <span>{e.location}</span>}
                    {e.grade && <strong>{e.grade}</strong>}
                  </p>
                  {e.details.length > 0 && <ul className="c-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
                </article>
              ))}
            </div>
          </section>
        )}

        {(v.certifications || v.achievements) && (
          <section id="recognition" className="c-wrap c-section">
            <h2 className="c-h2">Recognition</h2>
            <div className="c-grid2">
              {v.certifications && (
                <div className="c-card c-tile">
                  <h3 className="c-tile-title"><Icon.award size={18} /> Certifications</h3>
                  <ul className="c-plain">
                    {p.certifications.map((c, i) => (
                      <li key={i}>
                        <strong>{c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}</strong>
                        {(c.issuer || c.date) && <span>{[c.issuer, c.date].filter(Boolean).join(" · ")}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {v.achievements && (
                <div className="c-card c-tile">
                  <h3 className="c-tile-title"><Icon.star size={18} /> Achievements</h3>
                  <ul className="c-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
                </div>
              )}
            </div>
          </section>
        )}

        {v.extras && (
          <section id="more" className="c-wrap c-section">
            <div className="c-grid2">
              {p.extras.map((x, i) => (
                <div key={i} className="c-card c-tile">
                  <h3 className="c-tile-title">{x.title}</h3>
                  <ul className="c-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {v.contact && (
          <section id="contact" className="c-wrap c-section">
            <div className="c-promo">
              <div>
                <h2 className="c-display c-display-sm">Let&rsquo;s talk.</h2>
                <p className="c-promo-sub">
                  {p.contact.location ? `Based in ${p.contact.location}. ` : ""}The fastest way to reach {p.name ? p.name.split(" ")[0] : "me"} is below.
                </p>
              </div>
              <div className="c-contact">
                {p.contact.email && (
                  <a className="c-btn c-btn-accent" href={`mailto:${p.contact.email}`}><Icon.mail size={16} /> {p.contact.email}</a>
                )}
                {p.contact.phone && (
                  <a className="c-btn c-btn-light" href={telHref(p.contact.phone)}><Icon.phone size={16} /> {p.contact.phone}</a>
                )}
                {p.links.map((l) => (
                  <a key={l.url} className="c-btn c-btn-light" href={l.url} {...ext}>
                    <LinkIcon kind={l.kind} size={16} /> {l.kind === "portfolio" ? displayUrl(l.url) : l.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="c-footer">
        <div className="c-wrap c-footer-in">
          <span>© {p.name || "Portfolio"}</span>
          <span>Made with Folio by Work2Hire</span>
        </div>
      </footer>
    </div>
  );
}

export const canvasCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--ink:#1c1e21;--ink-deep:#0a1317;--charcoal:#444950;--steel:#5d6c7b;--stone:#8595a4;--hair:#ced0d4;--hair-soft:#dee3e9;--soft:#f1f4f7;--canvas:#fff}
body{background:var(--canvas);color:var(--ink);font-family:"Montserrat",Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;letter-spacing:-.16px}
.c-wrap{max-width:1200px;margin:0 auto;padding:0 32px}
.c-nav{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.88);backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid var(--hair-soft)}
.c-nav-in{height:64px;display:flex;align-items:center;gap:20px}
.c-brand{display:flex;align-items:center;gap:10px;font-weight:700;text-decoration:none;color:var(--ink-deep);white-space:nowrap}
.c-mark{width:32px;height:32px;border-radius:50%;background:var(--ink-deep);color:#fff;display:grid;place-items:center;font-size:12px;letter-spacing:0}
.c-tabs{display:flex;gap:8px;margin-left:auto;overflow-x:auto;scrollbar-width:none}
.c-tabs::-webkit-scrollbar{display:none}
.c-tab{padding:8px 16px;border:1px solid var(--hair);border-radius:100px;font-size:14px;font-weight:700;text-decoration:none;color:var(--ink);white-space:nowrap;transition:background .2s,color .2s}
.c-tab:hover{background:var(--ink-deep);color:#fff;border-color:var(--ink-deep)}
.c-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 30px;border-radius:100px;font-size:14px;font-weight:700;letter-spacing:-.14px;text-decoration:none;border:2px solid transparent;transition:transform .15s,background .2s,opacity .2s;white-space:nowrap}
.c-btn:active{transform:scale(.98)}
.c-btn-sm{padding:8px 18px}
.c-btn-ink{background:#000;color:#fff}.c-btn-ink:hover{background:var(--charcoal)}
.c-btn-outline{border-color:var(--ink-deep);color:var(--ink-deep);padding:12px 28px}@media (hover:hover){.c-btn-outline:hover{background:var(--ink-deep);color:#fff}}
.c-btn-ghost{border-color:rgba(10,19,23,.12);color:var(--ink-deep)}.c-btn-ghost:hover{border-color:var(--ink-deep)}
.c-btn-accent{background:var(--accent);color:#fff}.c-btn-accent:hover{filter:brightness(.92)}
.c-btn-light{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.18)}.c-btn-light:hover{background:rgba(255,255,255,.2)}
.c-hero{margin-top:32px;border-radius:40px;background:radial-gradient(120% 120% at 100% 0%,color-mix(in srgb,var(--accent) 22%,transparent) 0%,transparent 55%),linear-gradient(180deg,var(--soft),#fff);border:1px solid var(--hair-soft);padding:80px 64px;display:grid;grid-template-columns:1.4fr 1fr;gap:40px;align-items:center;overflow:hidden}
.c-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:100px;background:#fff;border:1px solid var(--hair-soft);font-size:13px;font-weight:700;color:var(--steel);margin-bottom:24px}
.c-display{font-size:64px;line-height:1.08;font-weight:600;letter-spacing:-1.6px;color:var(--ink-deep)}
.c-display-sm{font-size:48px;color:#fff}
.c-subtitle{font-size:22px;line-height:1.4;color:var(--charcoal);margin-top:16px;max-width:560px}
.c-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:36px}
.c-hero-art{position:relative;min-height:320px;display:grid;place-items:center}
.c-portrait{margin:0;width:min(100%,380px);aspect-ratio:1;border-radius:32px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(10,19,23,.45);transform:rotate(0deg)}
.c-portrait-img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.c-portrait:hover .c-portrait-img{transform:scale(1.04)}
.c-portrait-circle{border-radius:50%;box-shadow:0 30px 70px -25px color-mix(in srgb,var(--accent) 55%,transparent)}
.c-portrait-cutout,.c-portrait-ink{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 18%,#fff),#fff)}
.c-portrait-cutout .c-portrait-img,.c-portrait-ink .c-portrait-img{object-fit:contain;object-position:50% 100%;padding:24px 16px 0}
.c-portrait-frame .c-portrait-img{object-position:50% 20%}
.c-live{width:9px;height:9px;border-radius:50%;background:#31a24c;flex:none;box-shadow:0 0 0 4px rgba(49,162,76,.18)}
.c-float small{display:block;font-size:11px;font-weight:700;color:var(--steel);letter-spacing:.02em}
.c-orb{width:240px;height:240px;border-radius:50%;background:conic-gradient(from 200deg,var(--accent),#0a1317 55%,var(--accent));display:grid;place-items:center;color:#fff;font-size:72px;font-weight:700;letter-spacing:-2px;box-shadow:0 30px 80px -20px color-mix(in srgb,var(--accent) 60%,transparent)}
.c-float{position:absolute;margin:0;background:#fff;border:1px solid var(--hair-soft);border-radius:18px;padding:10px 16px;font-size:13px;font-weight:700;line-height:1.3;display:flex;gap:10px;align-items:center;max-width:280px;box-shadow:rgba(20,22,26,.18) 0 6px 24px}
.c-float-a{bottom:36px;left:-28px}.c-float-b{top:28px;right:-18px;border-radius:100px}
.c-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}
.c-stat{border:1px solid var(--hair-soft);border-radius:24px;padding:24px 28px;display:flex;align-items:baseline;gap:10px}
.c-stat strong{font-size:40px;font-weight:600;letter-spacing:-1px;color:var(--ink-deep)}
.c-stat span{color:var(--steel);font-weight:700;font-size:14px}
.c-section{padding-top:80px}
.c-h2{font-size:36px;line-height:1.28;font-weight:600;letter-spacing:-.6px;color:var(--ink-deep);margin-bottom:28px}
.c-h3{font-size:20px;line-height:1.3;font-weight:700;color:var(--ink-deep)}
.c-split{display:grid;grid-template-columns:1fr 2fr;gap:40px}
.c-prose p{font-size:20px;line-height:1.6;font-weight:400;color:var(--ink)}
.c-prose p+p{margin-top:16px}
.c-stack{display:grid;gap:16px}
.c-card{background:#fff;border:1px solid var(--hair-soft);border-radius:32px;padding:32px}
.c-exp-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.c-meta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--steel);font-size:14px;margin-top:6px}
.c-meta strong{color:var(--ink)}
.c-badges{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}
.c-badge{padding:4px 12px;border-radius:100px;background:var(--soft);font-size:12px;font-weight:700;color:var(--ink-deep);white-space:nowrap}
.c-badge-soft{background:color-mix(in srgb,var(--accent) 12%,#fff);color:color-mix(in srgb,var(--accent) 80%,#000)}
.c-list{list-style:none;margin-top:16px;display:grid;gap:10px}
.c-list li{position:relative;padding-left:20px;color:var(--charcoal);font-size:15px}
.c-list li::before{content:"";position:absolute;left:2px;top:.62em;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.c-grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.c-project{padding:0;overflow:hidden;display:flex;flex-direction:column}
.c-project-art{height:150px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 18%,var(--soft)),var(--soft));position:relative;overflow:hidden}
.c-project-art span{position:absolute;left:28px;top:22px;font-weight:700;font-size:13px;color:var(--steel)}
.c-project-art b{position:absolute;right:-6px;bottom:-34px;font-size:150px;line-height:1;font-weight:700;color:color-mix(in srgb,var(--accent) 70%,#0a1317);opacity:.9;letter-spacing:-6px}
.c-project-body{padding:28px 32px 32px;display:flex;flex-direction:column;gap:4px;flex:1}
.c-lead{color:var(--charcoal);font-size:16px;margin-top:4px}
.c-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.c-pill{padding:6px 14px;border-radius:100px;border:1px solid var(--hair);font-size:13px;font-weight:700;color:var(--ink)}
.c-project-foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:20px;gap:12px}
.c-skill-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px}
.c-tile{border-radius:24px;padding:28px}
.c-tile-title{font-size:16px;font-weight:700;display:flex;gap:8px;align-items:center;color:var(--ink-deep)}
.c-tile .c-chips{margin-top:14px}
.c-soft{background:var(--soft);border-radius:24px;padding:32px}
.c-icon{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;margin-bottom:18px;color:var(--accent)}
.c-plain{list-style:none;display:grid;gap:14px;margin-top:16px}
.c-plain li{display:grid;gap:2px}
.c-plain span{color:var(--steel);font-size:14px}
.c-plain a{text-decoration:none;border-bottom:1px solid var(--hair)}
.c-promo{background:var(--ink-deep);color:#fff;border-radius:32px;padding:64px;display:grid;grid-template-columns:1fr 1.2fr;gap:40px;align-items:center}
.c-promo-sub{color:rgba(255,255,255,.72);margin-top:12px;font-size:18px}
.c-contact{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}
.c-footer{margin-top:80px;border-top:1px solid var(--hair-soft);padding:32px 0;color:var(--steel);font-size:14px}
.c-footer-in{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media (max-width:1023px){.c-hero{grid-template-columns:1fr;padding:56px 40px}.c-hero-art{min-height:0;justify-items:start}.c-portrait{width:min(100%,260px);border-radius:28px}.c-portrait-circle{border-radius:50%}.c-float{position:static;margin-top:12px}.c-float-b{display:none}.c-promo{grid-template-columns:1fr}.c-contact{justify-content:flex-start}.c-split{grid-template-columns:1fr;gap:0}}
@media (max-width:767px){.c-wrap{padding:0 16px}.c-tabs{display:none}.c-nav-in .c-btn{margin-left:auto}.c-hero{border-radius:32px;padding:40px 24px;margin-top:16px}.c-display{font-size:40px;letter-spacing:-1px}.c-display-sm{font-size:36px}.c-subtitle{font-size:18px}.c-stats{grid-template-columns:1fr 1fr 1fr;gap:8px}.c-stat{flex-direction:column;gap:0;padding:16px;border-radius:20px}.c-stat strong{font-size:28px}.c-section{padding-top:56px}.c-h2{font-size:28px}.c-card{padding:24px;border-radius:24px}.c-project{padding:0}.c-project-body{padding:24px}.c-grid2{grid-template-columns:1fr}.c-skill-grid{grid-template-columns:1fr}.c-promo{padding:40px 24px}.c-prose p{font-size:17px}.c-btn{white-space:normal}}
@media (max-width:479px){.c-display{font-size:34px}.c-brand>span:last-child{display:none}}
.c-card,.c-soft,.c-stat{transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s,border-color .25s}
.c-card:hover,.c-soft:hover{transform:translateY(-3px);box-shadow:0 18px 40px -28px rgba(10,19,23,.35);border-color:var(--hair)}
.c-project-art b{transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.c-project:hover .c-project-art b{transform:translate(-10px,-8px) rotate(-4deg)}
.c-pill{transition:background .2s,color .2s,border-color .2s}.c-pill:hover{background:var(--ink-deep);color:#fff;border-color:var(--ink-deep)}
.c-orb,.c-float-b{animation:orb-float 7s ease-in-out infinite}
@keyframes orb-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@media (prefers-reduced-motion:reduce){.c-orb,.c-float-b{animation:none}}
${motionCss(".c-h2,.c-split,.c-card,.c-soft,.c-promo,.c-stat")}
`;
