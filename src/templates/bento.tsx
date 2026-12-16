import {
  BASE_CSS,
  ProgressBar,
  motionCss,
  Icon,
  LinkIcon,
  aboutParagraphs,
  allSkills,
  dateRange,
  displayUrl,
  ext,
  initials,

  telHref,
  visibility,
  Avatar,
  highlights,
  keyFacts,
  statusLine,
  type TemplateProps,
} from "./shared";

/**
 * BENTO — a playful, modular grid. Every piece of the resume becomes a tile,
 * so sparse resumes still look intentional and dense ones stay scannable.
 */
export function BentoTemplate({ profile: p, settings, avatar }: TemplateProps) {
  const v = visibility(p, settings);
  const h = highlights(p);
  const status = statusLine(h);
  const nums = keyFacts(p, v, 3, h);
  const skills = allSkills(p);
  const hasSide = Boolean(p.contact.location || p.contact.email || p.contact.phone);

  return (
    <div className="b-root">
      <ProgressBar />
      <main id="top" className="b-wrap">
        <div className="b-grid">
          <section className={`b-tile b-hero ${hasSide ? "b-span3" : "b-span4"}${avatar ? ` b-hero-art b-art-${avatar.shape}` : ""} rise`}>
            {avatar && <Avatar a={avatar} className="b-figure" />}
            <div className="b-hero-top">
              <span className="b-avatar">{initials(p.name)}</span>
              {p.links[0] && (
                <a className="b-status" href={p.links[0].url} {...ext}><LinkIcon kind={p.links[0].kind} size={14} /> {p.links[0].label}</a>
              )}
            </div>
            <h1 className="b-name">{p.name || "Portfolio"}</h1>
            {p.headline && <p className="b-headline">{p.headline}</p>}
            {status && (
              <p className="b-now">
                {h.now && <span className="b-dot" aria-hidden="true" />}
                <span>{status.lead}</span> {[status.role, status.company].filter(Boolean).join(" @ ")}
              </p>
            )}
          </section>

          {hasSide && (
          <section className="b-tile b-side rise rise-2">
            {p.contact.location && (
              <div className="b-fact"><Icon.pin size={18} /><span>{p.contact.location}</span></div>
            )}
            {p.contact.email && (
              <a className="b-fact" href={`mailto:${p.contact.email}`}><Icon.mail size={18} /><span>{p.contact.email}</span></a>
            )}
            {p.contact.phone && (
              <a className="b-fact" href={telHref(p.contact.phone)}><Icon.phone size={18} /><span>{p.contact.phone}</span></a>
            )}
            {p.contact.email && <a className="b-btn" href={`mailto:${p.contact.email}`}>Get in touch <Icon.arrow size={16} /></a>}
          </section>
          )}

          {v.about && (
            <section id="about" className={`b-tile ${nums.length ? "b-span3" : "b-span4"} rise rise-3`}>
              <h2 className="b-label">About</h2>
              {aboutParagraphs(p.about).map((t, i) => <p key={i} className="b-about">{t}</p>)}
            </section>
          )}

          {nums.length > 0 && (
            <section className={`b-tile b-stats ${v.about ? "" : "b-span4 b-stats-row"} rise rise-3`}>
              {nums.map((s) => (
                <div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>
              ))}
            </section>
          )}

          {v.skills && (
            <section id="skills" className="b-tile b-span4 b-skills">
              <h2 className="b-label">Toolbox</h2>
              {p.skills.length > 1 && p.skills.every((g) => g.category) ? (
                <div className="b-skill-groups">
                  {p.skills.map((g, i) => (
                    <div key={i}>
                      <h3 className="b-mini">{g.category}</h3>
                      <div className="b-chips">{g.items.map((s) => <span key={s} className="b-chip">{s}</span>)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="b-chips">{skills.map((s) => <span key={s} className="b-chip">{s}</span>)}</div>
              )}
            </section>
          )}

          {v.experience && (
            <section id="experience" className="b-tile b-span4">
              <h2 className="b-label"><Icon.brief size={16} /> Experience</h2>
              <div className="b-exp">
                {p.experience.map((e, i) => (
                  <article key={i} className="b-exp-item">
                    <div className="b-exp-head">
                      <div>
                        <h3 className="b-h3">{e.role || e.company}</h3>
                        <p className="b-muted">{[e.role ? e.company : "", e.location].filter(Boolean).join(" · ")}</p>
                      </div>
                      <div className="b-tags">
                        {e.type === "internship" && <span className="b-tag b-tag-accent">Internship</span>}
                        {dateRange(e.startDate, e.endDate) && <span className="b-tag">{dateRange(e.startDate, e.endDate)}</span>}
                      </div>
                    </div>
                    {e.bullets.length > 0 && <ul className="b-list">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {v.projects &&
            p.projects.filter((x) => x.name).map((x, i) => (
              <section key={i} id={i === 0 ? "projects" : undefined} className={`b-tile b-project ${i % 3 === 0 ? "b-span2 b-feature" : "b-span2"}`}>
                <div className="b-project-top">
                  <span className="b-label">Project {String(i + 1).padStart(2, "0")}</span>
                  {x.link && <a className="b-round" href={x.link} {...ext} aria-label={`Open ${x.name}`}><Icon.arrow size={18} /></a>}
                </div>
                <h3 className="b-ptitle">{x.name}</h3>
                {x.description && <p className="b-pdesc">{x.description}</p>}
                {x.bullets.length > 0 && <ul className="b-list">{x.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                {x.tech.length > 0 && <div className="b-chips b-chips-sm">{x.tech.map((t) => <span key={t} className="b-chip">{t}</span>)}</div>}
              </section>
            ))}

          {v.education &&
            p.education.map((e, i) => (
              <section key={i} id={i === 0 ? "education" : undefined} className="b-tile b-span2 b-edu">
                <span className="b-icon"><Icon.cap size={20} /></span>
                <h3 className="b-h3">{e.institution || e.degree}</h3>
                {e.institution && e.degree && <p className="b-text">{e.degree}</p>}
                <div className="b-tags">
                  {dateRange(e.startDate, e.endDate) && <span className="b-tag">{dateRange(e.startDate, e.endDate)}</span>}
                  {e.grade && <span className="b-tag b-tag-accent">{e.grade}</span>}
                  {e.location && <span className="b-tag">{e.location}</span>}
                </div>
                {e.details.length > 0 && <ul className="b-list">{e.details.map((d, j) => <li key={j}>{d}</li>)}</ul>}
              </section>
            ))}

          {v.certifications && (
            <section className="b-tile b-span2">
              <h2 className="b-label"><Icon.award size={16} /> Certifications</h2>
              <ul className="b-stack">
                {p.certifications.map((c, i) => (
                  <li key={i}>
                    <strong>{c.link ? <a href={c.link} {...ext}>{c.title}</a> : c.title}</strong>
                    {(c.issuer || c.date) && <span className="b-muted">{[c.issuer, c.date].filter(Boolean).join(" · ")}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {v.achievements && (
            <section className="b-tile b-span2 b-dark">
              <h2 className="b-label"><Icon.star size={16} /> Achievements</h2>
              <ul className="b-list">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </section>
          )}

          {v.extras &&
            p.extras.map((x, i) => (
              <section key={i} className="b-tile b-span2">
                <h2 className="b-label">{x.title}</h2>
                <ul className="b-list">{x.items.map((a, j) => <li key={j}>{a}</li>)}</ul>
              </section>
            ))}

          {v.contact && p.links.length > 0 && (
            <section id="contact" className="b-tile b-span4 b-links">
              <h2 className="b-label">Find me online</h2>
              <div className="b-link-grid">
                {p.links.map((l) => (
                  <a key={l.url} href={l.url} {...ext} className="b-link">
                    <LinkIcon kind={l.kind} size={22} />
                    <span><strong>{l.label}</strong><small>{displayUrl(l.url)}</small></span>
                    <Icon.arrow size={16} />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
        <footer className="b-foot">
          <span>{p.name}</span>
          <span>Made with Folio by Work2Hire</span>
        </footer>
      </main>
    </div>
  );
}

export const bentoCss = (accent: string) => `${BASE_CSS}
:root{--accent:${accent};--bg:#efefec;--tile:#fff;--ink:#121212;--mute:#5e5e59;--line:#e5e5e0}
body{background:var(--bg);color:var(--ink);font-family:"Space Grotesk","Inter",system-ui,sans-serif;font-size:16px;line-height:1.55}
.b-wrap{max-width:1180px;margin:0 auto;padding:28px}
.b-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;grid-auto-flow:dense}
.b-tile{background:var(--tile);border-radius:28px;padding:28px;border:1px solid var(--line);transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s}
.b-tile:hover{transform:translateY(-2px);box-shadow:0 18px 40px -24px rgba(0,0,0,.25)}
.b-span2{grid-column:span 2}.b-span3{grid-column:span 3}.b-span4{grid-column:span 4}
.b-hero{background:var(--accent);color:#fff;border:0;min-height:320px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.b-hero::after{content:"";position:absolute;right:-90px;bottom:-120px;width:360px;height:360px;border-radius:50%;border:56px solid rgba(255,255,255,.12)}
.b-hero-art::after{display:none}
.b-figure{position:absolute;right:20px;bottom:0;height:92%;width:auto;max-width:48%;object-fit:contain;object-position:100% 100%;pointer-events:none;transition:transform .8s cubic-bezier(.2,.7,.2,1);transform-origin:50% 100%}
.b-hero:hover .b-figure{transform:translateY(-6px)}
.b-art-circle .b-figure{height:auto;width:min(40%,250px);aspect-ratio:1;bottom:50%;right:36px;transform:translateY(50%);border-radius:50%;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
.b-art-circle:hover .b-figure{transform:translateY(calc(50% - 6px))}
.b-art-frame .b-figure,.b-art-scene .b-figure{top:20px;right:20px;bottom:20px;height:auto;width:min(40%,280px);max-width:none;object-fit:cover;border-radius:20px}
.b-art-ink .b-figure{filter:invert(1);opacity:.92}
.b-hero-art .b-name,.b-hero-art .b-headline,.b-hero-art .b-now{max-width:60%}
.b-now{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:22px;font-size:14px;font-weight:600;background:rgba(0,0,0,.22);padding:8px 14px;border-radius:14px;position:relative;z-index:1;align-self:flex-start}
.b-now>span:not(.b-dot){opacity:.75;font-weight:500}
.b-dot{width:8px;height:8px;border-radius:50%;background:#b4f461;box-shadow:0 0 0 3px rgba(180,244,97,.25)}
.b-hero-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.b-avatar{width:64px;height:64px;border-radius:20px;background:rgba(0,0,0,.22);display:grid;place-items:center;font-size:22px;font-weight:700}
.b-status{display:inline-flex;align-items:center;gap:8px;background:rgba(0,0,0,.28);padding:8px 14px;border-radius:100px;font-size:13px;font-weight:600;text-decoration:none;color:#fff;position:relative;z-index:1}
.b-status:hover{background:rgba(0,0,0,.3)}
.b-name{font-size:clamp(42px,6.4vw,84px);line-height:.95;letter-spacing:-.045em;font-weight:700;margin-top:40px;position:relative;z-index:1}
.b-headline{font-size:20px;margin-top:12px;max-width:620px;position:relative;z-index:1}
.b-side{display:flex;flex-direction:column;gap:12px;justify-content:flex-end}
.b-fact{display:flex;gap:12px;align-items:center;text-decoration:none;font-size:14.5px;color:var(--ink);min-width:0}
.b-fact span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.b-fact svg{flex-shrink:0;color:var(--accent)}
.b-btn{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--ink);color:#fff;text-decoration:none;border-radius:18px;padding:16px 18px;font-weight:600}
.b-btn:hover{background:var(--accent)}
.b-label{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;color:var(--mute);display:flex;align-items:center;gap:8px;margin-bottom:14px}
.b-about{font-size:clamp(18px,2vw,22px);line-height:1.5;letter-spacing:-.01em}
.b-about+.b-about{margin-top:12px}
.b-stats{display:grid;gap:10px;align-content:center}
.b-stats div{display:flex;align-items:baseline;gap:10px;border-bottom:1px solid var(--line);padding-bottom:8px}
.b-stats div:last-child{border:0}
.b-stats strong{font-size:44px;letter-spacing:-.04em;line-height:1;color:var(--accent)}
.b-stats span{color:var(--mute);font-size:14px}
.b-stats-row{grid-template-columns:repeat(3,1fr)}.b-stats-row div{border:0}
.b-skills{background:var(--ink);color:#fff;border:0}
.b-skills .b-label{color:rgba(255,255,255,.6)}
.b-skill-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}
.b-mini{font-size:14px;font-weight:600;margin-bottom:10px;color:rgba(255,255,255,.85)}
.b-chips{display:flex;flex-wrap:wrap;gap:8px}
.b-chip{padding:7px 14px;border-radius:100px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);font-size:14px}
.b-chips-sm{margin-top:auto;padding-top:16px}
.b-chips-sm .b-chip{background:var(--bg);border-color:var(--line);font-size:13px;padding:5px 12px}
.b-exp{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.b-exp-item{background:var(--bg);border-radius:20px;padding:22px}
.b-exp-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.b-h3{font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.25}
.b-muted{color:var(--mute);font-size:14px;margin-top:2px}
.b-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}
.b-tag{padding:4px 10px;border-radius:100px;background:var(--tile);border:1px solid var(--line);font-size:12px;font-weight:600;white-space:nowrap}
.b-tag-accent{background:var(--accent);color:#fff;border-color:var(--accent)}
.b-list{list-style:none;margin-top:12px;display:grid;gap:8px}
.b-list li{padding-left:18px;position:relative;font-size:15px;color:#3a3a37}
.b-list li::before{content:"";position:absolute;left:0;top:.6em;width:8px;height:8px;border-radius:3px;background:var(--accent)}
.b-dark{background:var(--ink);border:0}.b-dark .b-label{color:rgba(255,255,255,.6)}.b-dark .b-list li{color:rgba(255,255,255,.88)}
.b-project{display:flex;flex-direction:column}
.b-feature{background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 14%,#fff),#fff 60%)}
.b-project-top{display:flex;justify-content:space-between;align-items:center}
.b-project-top .b-label{margin:0}
.b-round{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:#fff;transition:background .2s,transform .2s}
.b-round:hover{background:var(--accent);transform:rotate(45deg)}
.b-ptitle{font-size:30px;letter-spacing:-.03em;line-height:1.1;margin-top:22px;font-weight:700}
.b-pdesc{color:var(--mute);margin-top:6px;font-size:16px}
.b-edu .b-icon{width:44px;height:44px;border-radius:14px;background:color-mix(in srgb,var(--accent) 14%,#fff);color:var(--accent);display:grid;place-items:center;margin-bottom:16px}
.b-text{margin:4px 0 12px;color:#3a3a37}
.b-stack{list-style:none;display:grid;gap:12px}
.b-stack li{display:grid;gap:2px}
.b-stack a{color:inherit}
.b-links{background:transparent;border:2px dashed #d6d6d0}
.b-links:hover{transform:none;box-shadow:none}
.b-link-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.b-link{display:flex;align-items:center;gap:14px;background:var(--tile);border-radius:18px;padding:16px 18px;text-decoration:none;border:1px solid var(--line);transition:border-color .2s}
.b-link:hover{border-color:var(--accent)}
.b-link span{display:grid;flex:1;min-width:0}
.b-link small{color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.b-foot{display:flex;justify-content:space-between;padding:28px 6px 8px;color:var(--mute);font-size:13px}
@media (max-width:1023px){.b-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.b-span3,.b-span4{grid-column:span 2}.b-side{grid-column:span 2}.b-stats{grid-column:span 2;grid-template-columns:repeat(3,1fr)}.b-stats div{border:0}}
@media (max-width:640px){.b-wrap{padding:12px}.b-grid{grid-template-columns:1fr;gap:10px}.b-span2,.b-span3,.b-span4,.b-side,.b-stats{grid-column:span 1}.b-tile{padding:22px;border-radius:24px}.b-hero{min-height:260px}.b-hero-art{padding-bottom:230px}.b-hero-art .b-name,.b-hero-art .b-headline,.b-hero-art .b-now{max-width:none}.b-figure{height:220px;max-width:80%;right:12px}.b-art-circle .b-figure{width:190px;bottom:20px;transform:none}.b-art-frame .b-figure,.b-art-scene .b-figure{top:auto;left:22px;right:22px;bottom:22px;width:auto;height:200px}.b-exp{grid-template-columns:1fr}.b-stats strong{font-size:32px}.b-stats div{flex-direction:column;gap:0}.b-ptitle{font-size:26px}}
.b-chip{transition:background .2s,transform .2s}.b-skills .b-chip:hover{background:var(--accent);border-color:var(--accent);transform:translateY(-2px)}
.b-avatar{transition:transform .5s cubic-bezier(.2,.7,.2,1)}.b-hero:hover .b-avatar{transform:rotate(-8deg) scale(1.05)}
.b-hero::after{transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}.b-hero:hover::after{transform:scale(1.15) translate(-12px,-12px)}
${motionCss(".b-tile")}
`;
