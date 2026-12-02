import React from 'react';

import AgentConsole, { cvHref } from './components/AgentConsole.jsx';
import {
  atsCvDownloads,
  certifications,
  chronologyEntries,
  classicCvDownloads,
  contactLinks,
  education,
  focusRoles,
  languages,
  projectCards,
  resultsLedger,
  skillGroups,
  workFilters,
} from './data/cvData.js';

const SITE_SOURCE = 'https://github.com/wesleyzilva/portfolio';
const founderCard = projectCards.find((project) => project.id === 'datasocial-onganizator');
const primaryCv = atsCvDownloads.find((cv) => cv.id === 'agentic-tpm') ?? atsCvDownloads[0];

const trackEvent = (eventName, params = {}) => {
  if (typeof window === 'undefined') return;
  const payload = { page_title: document.title, page_location: window.location.href, ...params };
  if (typeof window.gtag === 'function') window.gtag('event', eventName, payload);
  if (typeof window.clarity === 'function') window.clarity('event', eventName);
};

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Where each kind of CV evidence lives on the page.
const targetForSource = (id) => {
  if (id.startsWith('project-')) return { project: id.slice('project-'.length) };
  if (id.startsWith('career-') || id === 'tpm-milestones-career' || id === 'career') return { section: 'career' };
  if (id.startsWith('skills-') || ['profile-education', 'profile-certifications', 'profile-languages'].includes(id)) return { section: 'credentials' };
  if (['profile-contact', 'profile-calendar', 'profile-compensation', 'profile-availability', 'profile-cv'].includes(id)) return { section: 'contact' };
  if (id === 'brand-datasocial') return { section: 'founder' };
  if (id === 'profile-impact' || id === 'recent-journey' || id.startsWith('focus-')) return { section: 'results' };
  return { section: 'roles' };
};

const NAV = [
  { id: 'agent', label: '#askToTPM' },
  { id: 'results', label: 'Results' },
  { id: 'work', label: 'Work' },
  { id: 'career', label: 'Career' },
  { id: 'founder', label: 'Founder' },
  { id: 'contact', label: 'Contact' },
];

function App() {
  const [lang, setLang] = React.useState('en');
  const [filter, setFilter] = React.useState('all');
  const [openProject, setOpenProject] = React.useState(null);
  const [agentRequest, setAgentRequest] = React.useState(null);

  const scrollToId = React.useCallback((id) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
  }, []);

  React.useEffect(() => {
    trackEvent('portfolio_page_view', { page_path: `${window.location.pathname}${window.location.hash}` });
    const hash = window.location.hash.replace('#', '');
    if (hash) window.requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
  }, []);

  const openSource = React.useCallback((source) => {
    trackEvent('chat_source_click', { source_id: source.id, section: source.section ?? 'proof' });
    const target = targetForSource(source.id);
    if (target.project) {
      setFilter('all');
      setOpenProject(target.project);
      trackEvent('project_detail_view', { project_id: target.project, trigger: 'evidence' });
      window.requestAnimationFrame(() => scrollToId(`project-${target.project}`));
    } else {
      scrollToId(target.section);
    }
  }, [scrollToId]);

  const askAgentAbout = (question) => setAgentRequest({ question, nonce: Date.now() });

  const trackLink = (label, url, section) => trackEvent('external_link_click', { link_label: label, link_url: url, section });
  const trackCv = (cv, section) => trackEvent('cv_download_click', { cv_language: cv.label, cv_file: cv.fileName, section });

  const visibleProjects = filter === 'all' ? projectCards : projectCards.filter((project) => project.focus.includes(filter));

  return (
    <>
      <a className="skip-link" href="#agent">Skip to #askToTPM</a>

      <header className="site-header">
        <a className="wordmark" href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }}>
          <img src={`${import.meta.env.BASE_URL}assets/profile.png?v=3`} alt="" width="36" height="36" />
          <span>Wesley Silva</span>
        </a>
        <nav className="site-nav" aria-label="Sections">
          {NAV.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={(event) => { event.preventDefault(); scrollToId(item.id); trackEvent('section_selected', { section_id: item.id }); }}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="button button-small" href={cvHref(primaryCv.fileName)} download onClick={() => trackCv(primaryCv, 'header')}>Download CV</a>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-top">
          <h1 id="hero-title" className="hero-title">
            <span>Applied AI Engineer</span>
            <span>&amp; Agentic TPM</span>
          </h1>
          <div className="hero-intro">
            <img className="hero-photo" src={`${import.meta.env.BASE_URL}assets/profile.png?v=3`} alt="Wesley Silva" width="88" height="88" />
            <div>
              <p className="lede">
                I&apos;m Wesley Silva. I build AI on payments data at Serasa Experian and run agentic delivery for engineering
                squads across LATAM, the US, the UK, South Africa and India.
              </p>
              <p className="hero-availability">
                14+ years, PSM III. Remote from Brazil (UTC−3), open to nearshore, offshore and international roles.
              </p>
            </div>
          </div>
          </div>
          {/* #askToTPM is the agent's name on LinkedIn posts; …/portfolio/#askToTPM lands here. */}
          <span id="askToTPM" className="anchor-alias" aria-hidden="true" />
          <AgentConsole lang={lang} onLangChange={setLang} onOpenSource={openSource} onTrack={trackEvent} request={agentRequest} />
        </section>

        <section id="results" className="section results" aria-labelledby="results-title">
          <span id="last-two-years" className="anchor-alias" aria-hidden="true" />
          <div className="section-head">
            <h2 id="results-title">Results, in numbers</h2>
            <p className="section-lede">The same figures as my LinkedIn profile. Select a line to see the work behind it.</p>
          </div>
          <table className="ledger">
            <caption className="visually-hidden">Results with period and proof</caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">What changed</th>
                <th scope="col" className="num">Result</th>
              </tr>
            </thead>
            <tbody>
              {resultsLedger.map((row) => (
                <tr key={row.what}>
                  <td className="ledger-period">{row.period}</td>
                  <td>
                    <button type="button" className="ledger-what" onClick={() => openSource({ id: row.proof })}>{row.what}</button>
                  </td>
                  <td className="num ledger-result">{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="roles" className="section roles" aria-labelledby="roles-title">
          <div className="section-head">
            <h2 id="roles-title">Two roles, one way of working</h2>
            <p className="section-lede">I build the AI and I run the program around it. Every line links to its proof.</p>
          </div>
          <div className="roles-grid">
            {focusRoles.map((role) => (
              <article key={role.id} className={`role role-${role.id}`}>
                <h3>{role.title}</h3>
                <p className="role-summary">{role.summary}</p>
                <ul className="role-points">
                  {role.points.map((point) => (
                    <li key={point.text}>
                      <span>{point.text}</span>{' '}
                      {point.href ? (
                        <a href={point.href} target="_blank" rel="noreferrer" onClick={() => trackLink(role.title, point.href, 'roles')}>See the code</a>
                      ) : (
                        <button type="button" className="link-button" onClick={() => openSource({ id: point.proof })}>See the proof</button>
                      )}
                    </li>
                  ))}
                </ul>
                <button type="button" className="button" onClick={() => askAgentAbout(lang === 'pt' ? role.questionPt : role.question)}>
                  Ask #askToTPM about this
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="section work" aria-labelledby="work-title">
          <span id="portfolio" className="anchor-alias" aria-hidden="true" />
          <div className="section-head">
            <h2 id="work-title">Work</h2>
            <p className="section-lede">{projectCards.length} case studies with context, role, actions and results. The numbers match my CV and #askToTPM.</p>
          </div>
          <div className="filters" role="group" aria-label="Filter work">
            {workFilters.map((item) => {
              const count = item.id === 'all' ? projectCards.length : projectCards.filter((project) => project.focus.includes(item.id)).length;
              return (
                <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
                  {item.label} <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>
          <ul className="work-list">
            {visibleProjects.map((project) => {
              const open = openProject === project.id;
              return (
                <li key={project.id} id={`project-${project.id}`} className={`work-item${open ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="work-toggle"
                    aria-expanded={open}
                    aria-controls={`project-body-${project.id}`}
                    onClick={() => {
                      setOpenProject(open ? null : project.id);
                      if (!open) trackEvent('project_card_click', { project_id: project.id, project_title: project.title });
                    }}
                  >
                    <span className="work-number">{project.number}</span>
                    <span className="work-heading">
                      <span className="work-title">{project.title}</span>
                      <span className="work-meta">{project.category}, {project.duration}</span>
                    </span>
                    <span className="work-result">{project.results[0]}</span>
                  </button>
                  {open ? (
                    <div id={`project-body-${project.id}`} className="work-body">
                      <p className="work-summary">{project.summary}</p>
                      <dl className="work-facts">
                        <div><dt>Context</dt><dd>{project.context}</dd></div>
                        <div><dt>Role</dt><dd>{project.role}</dd></div>
                      </dl>
                      <div className="work-columns">
                        <div>
                          <h4>What I did</h4>
                          <ul>{project.actions.map((item) => <li key={item}>{item}</li>)}</ul>
                        </div>
                        <div>
                          <h4>Results</h4>
                          <ul>{project.results.map((item) => <li key={item}>{item}</li>)}</ul>
                        </div>
                      </div>
                      <p className="work-tags">{project.tags.join(', ')}. Location: {project.location.join(', ')}. Evidence: {project.status.toLowerCase()}.</p>
                      <button type="button" className="button" onClick={() => askAgentAbout(`Tell me about ${project.title}`)}>Ask #askToTPM about this project</button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <section id="career" className="section career" aria-labelledby="career-title">
          <span id="about" className="anchor-alias" aria-hidden="true" />
          <div className="section-head">
            <h2 id="career-title">Career</h2>
            <p className="section-lede">
              Roles and dates as on my{' '}
              <a href={contactLinks.linkedin} target="_blank" rel="noreferrer" onClick={() => trackLink('LinkedIn', contactLinks.linkedin, 'career')}>LinkedIn profile</a>.
            </p>
          </div>
          <ol className="timeline">
            {chronologyEntries.map((entry) => {
              const [company, place] = entry.company.split(' · ');
              return (
                <li key={`${entry.year}-${entry.title}`} className={/present/i.test(entry.year) ? 'is-current' : undefined}>
                  <p className="timeline-period">{entry.year}</p>
                  <div className="timeline-body">
                    <h3>{entry.title}</h3>
                    <p className="timeline-org">{company}{place ? `, ${place}` : ''}</p>
                    <p>{entry.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="founder" className="section founder" aria-labelledby="founder-title">
          <div className="section-head">
            <h2 id="founder-title">Founder of DataSocIAl</h2>
            <p className="section-lede">
              Since 2025 I build ONGanizator, a platform that helps social-impact organizations prove their maturity and raise
              funds, and helps funders follow the impact.
            </p>
          </div>
          <div className="founder-body">
            <ul className="founder-points">
              {founderCard.actions.slice(0, 4).map((item) => <li key={item}>{item}</li>)}
            </ul>
            <div className="founder-links">
              <a className="button button-primary" href={contactLinks.onganizator} target="_blank" rel="noreferrer" onClick={() => trackLink('ONGanizator demo', contactLinks.onganizator, 'founder')}>Open the live demo</a>
              <a className="button" href={contactLinks.onganizatorCode} target="_blank" rel="noreferrer" onClick={() => trackLink('ONGanizator code', contactLinks.onganizatorCode, 'founder')}>Read the code</a>
              <p className="founder-note">{founderCard.results[0]}</p>
            </div>
          </div>
        </section>

        <section id="credentials" className="section credentials" aria-labelledby="credentials-title">
          <span id="skills" className="anchor-alias" aria-hidden="true" />
          <div className="section-head">
            <h2 id="credentials-title">Education and credentials</h2>
          </div>
          <div className="credentials-grid">
            <div>
              <h3>Education</h3>
              <ul className="plain-list">
                {education.map((item) => (
                  <li key={item.program}>
                    <strong>{item.program}</strong>
                    <span>{item.school}, {item.period}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Certifications</h3>
              <ul className="plain-list">{certifications.map((item) => <li key={item}>{item}</li>)}</ul>
              <h3>Languages</h3>
              <ul className="plain-list">{languages.map((item) => <li key={item.name}>{item.name}: {item.level.toLowerCase()}</li>)}</ul>
            </div>
            <div className="toolkit">
              <h3>Toolkit</h3>
              <dl>
                {skillGroups.map((group) => (
                  <div key={group.title}>
                    <dt>{group.title}</dt>
                    <dd>{group.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="section-head">
            <h2 id="contact-title">Talk to me about the role</h2>
            <p className="section-lede">I reply within 24 hours, with working-day overlap for the US and Europe.</p>
          </div>
          <div className="contact-actions">
            <a className="button button-primary" href={`mailto:${contactLinks.email}?subject=${encodeURIComponent('Role for Wesley Silva')}`} onClick={() => trackLink('Email', 'mailto', 'contact')}>Email {contactLinks.email}</a>
            <a className="button" href={contactLinks.whatsapp} target="_blank" rel="noreferrer" onClick={() => trackLink('WhatsApp', contactLinks.whatsapp, 'contact')}>WhatsApp</a>
            <a className="button" href={`tel:${contactLinks.phone}`} onClick={() => trackLink('Call', 'tel', 'contact')}>Call +55 16 99721-2966</a>
          </div>
          <ul className="contact-links">
            <li><a href={contactLinks.linkedin} target="_blank" rel="noreferrer" onClick={() => trackLink('LinkedIn', contactLinks.linkedin, 'contact')}>LinkedIn</a></li>
            <li><a href={contactLinks.github} target="_blank" rel="noreferrer" onClick={() => trackLink('GitHub', contactLinks.github, 'contact')}>GitHub</a></li>
            <li><a href={contactLinks.loom} target="_blank" rel="noreferrer" onClick={() => trackEvent('loom_video_intent', { video_title: 'Introduction', section: 'contact' })}>Video introduction on Loom</a></li>
          </ul>
          <div className="cv-grid">
            <div>
              <h3>CVs for applicant tracking systems</h3>
              <ul className="plain-list">
                {atsCvDownloads.map((cv) => (
                  <li key={cv.id}>
                    <a href={cvHref(cv.fileName)} download onClick={() => trackCv(cv, 'contact')}>{cv.label} (PDF)</a>
                    <span>{cv.description}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Classic CV in {classicCvDownloads.length} languages</h3>
              <ul className="cv-languages">
                {classicCvDownloads.map((cv) => (
                  <li key={cv.fileName}>
                    <a href={cvHref(cv.fileName)} download onClick={() => trackCv(cv, 'contact')}>{cv.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          #askToTPM, the agent on this page, runs in your browser and answers from my CV and project data.{' '}
          <a href={`${import.meta.env.BASE_URL}llms.txt`}>Machine-readable profile</a>.{' '}
          <a href={SITE_SOURCE} target="_blank" rel="noreferrer">Source on GitHub</a>.
        </p>
        <p>Wesley Gomes da Silva, LatAm.AIgile.</p>
      </footer>
    </>
  );
}

export default App;
