import React from 'react';

import AgentConsole, { AgentPanel, cvHref, useAgentSession } from './components/AgentConsole.jsx';
import IntroVideo from './components/IntroVideo.jsx';
import { introVideo } from './data/introVideo.js';
import { autoOpenDecision, markSeen, pickVideo, readSeen } from './lib/introRules.js';
import {
  certifications,
  chronologyEntries,
  contactLinks,
  cvFiles,
  cvFor,
  cvLanguages,
  education,
  focusRoles,
  handsOn,
  languages,
  lastFourProjects,
  projectCards,
  projectsDelivered,
  resultsLedger,
  skillGroups,
  workFilters,
} from './data/cvData.js';

const SITE_SOURCE = 'https://github.com/wesleyzilva/portfolio';
const founderCard = projectCards.find((project) => project.id === 'datasocial-onganizator');
// English and Portuguese carry both CV profiles; the other languages carry the Applied AI Engineer & Agentic TPM CV.
const MAIN_CV_LANGUAGES = ['en', 'pt'];
const otherCvLanguages = cvLanguages.filter((item) => !MAIN_CV_LANGUAGES.includes(item.lang));
const otherCvs = otherCvLanguages.map((item) => cvFor(item.lang));
const otherCvNames = `${otherCvLanguages.slice(0, -1).map((item) => item.name).join(', ')} and ${otherCvLanguages.at(-1).name}`;
// Sets the parts of a line wrapped in **…** in bold.
const withBold = (text) => text.split('**').map((part, index) => (index % 2 ? <strong key={part}>{part}</strong> : part));
const emailHref = `mailto:${contactLinks.email}?subject=${encodeURIComponent('Role for Wesley Silva')}`;

const trackEvent = (eventName, params = {}) => {
  if (typeof window === 'undefined') return;
  const payload = { page_title: document.title, page_location: window.location.href, ...params };
  if (typeof window.gtag === 'function') window.gtag('event', eventName, payload);
  if (typeof window.clarity === 'function') window.clarity('event', eventName);
};

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The intro is on once its video is in public/intro/ and listed in src/data/introVideo.js.
const introReady = Boolean(pickVideo(introVideo.videos, 'en'));
// With linkOnly the intro opens only from ?intro=1 or #intro, and the page shows no link to it.
const introLinks = introReady && !introVideo.linkOnly;
// The intro opens at the start of every visit: what it remembers lasts for the browser session (this tab).
const visitStore = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};
// After the intro, a link that opened it (?intro=1 or #intro) does not open it again on reload.
const dropIntroFromUrl = () => {
  const url = new URL(window.location.href);
  const hadParam = url.searchParams.has('intro');
  url.searchParams.delete('intro');
  if (url.hash === '#intro') url.hash = '';
  if (hadParam || window.location.hash === '#intro') window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
};

// Where each kind of CV evidence lives on the page.
const targetForSource = (id) => {
  if (id.startsWith('project-')) return { project: id.slice('project-'.length) };
  if (id.startsWith('career-') || id === 'tpm-milestones-career' || id === 'career') return { section: 'career' };
  if (id.startsWith('skills-') || ['profile-education', 'profile-certifications', 'profile-languages'].includes(id)) return { section: 'credentials' };
  if (['profile-contact', 'profile-calendar', 'profile-compensation', 'profile-availability', 'profile-cv'].includes(id)) return { section: 'contact' };
  if (id === 'brand-datasocial') return { section: 'founder' };
  if (id === 'profile-hands-on') return { section: 'hands-on' };
  if (id === 'profile-projects') return { section: 'work' };
  if (id === 'profile-impact' || id === 'recent-journey' || id.startsWith('focus-')) return { section: 'results' };
  return { section: 'roles' };
};

const NAV = [
  { id: 'agent', label: '#askToTPM' },
  { id: 'results', label: 'Results' },
  { id: 'hands-on', label: 'Hands-on' },
  { id: 'work', label: 'Work' },
  { id: 'career', label: 'Career' },
  { id: 'founder', label: 'Founder' },
  { id: 'contact', label: 'Contact' },
];

function App() {
  const [lang, setLang] = React.useState('en');
  const [filter, setFilter] = React.useState('all');
  const [openProject, setOpenProject] = React.useState(null);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [pastConsole, setPastConsole] = React.useState(false);
  const [introOpen, setIntroOpen] = React.useState(false);
  const session = useAgentSession({ lang, onTrack: trackEvent });
  const { setMode } = session;

  const openIntro = React.useCallback((trigger) => {
    setIntroOpen(true);
    trackEvent('intro_video_open', { trigger });
  }, []);

  const finishIntro = () => {
    markSeen(visitStore(), introVideo.version);
    dropIntroFromUrl();
    setIntroOpen(false);
  };

  const closeIntro = React.useCallback((how, stats) => {
    finishIntro();
    trackEvent('intro_video_close', { how, ...stats });
  }, []);

  // The end of the video, or "Ask #askToTPM", goes straight to the conversation, ready for a question.
  const introToChat = React.useCallback((trigger, stats) => {
    finishIntro();
    trackEvent('intro_video_to_chat', { trigger, ...stats });
    setMode('ask');
    setPanelOpen(true);
    trackEvent('agent_panel_open', { trigger: `intro_${trigger}` });
  }, [setMode]);

  // The intro opens by itself at the start of every visit, except on a section link (#askToTPM, #work) or when the
  // visitor scrolls, types or clicks first. A reload in the same tab does not open it again.
  React.useEffect(() => {
    const decision = autoOpenDecision({
      search: window.location.search,
      hash: window.location.hash,
      seenVersion: readSeen(visitStore()),
      version: introVideo.version,
      ready: introReady,
      linkOnly: Boolean(introVideo.linkOnly),
    });
    if (!decision.open) return undefined;
    const engaged = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
    const stop = () => {
      window.clearTimeout(timer);
      engaged.forEach((name) => window.removeEventListener(name, cancel));
    };
    const cancel = () => {
      stop();
      trackEvent('intro_video_skipped', { reason: 'engaged_first' });
    };
    const timer = window.setTimeout(() => {
      stop();
      openIntro(decision.reason === 'link' ? 'link' : 'auto');
    }, decision.reason === 'link' ? 0 : 700);
    if (decision.reason !== 'link') engaged.forEach((name) => window.addEventListener(name, cancel, { passive: true }));
    return stop;
  }, [openIntro]);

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

  // The #askToTPM button appears only after the visitor has scrolled past the agent on the page.
  // A scroll check, not an IntersectionObserver: a jump from above the agent to below it never crosses it.
  React.useEffect(() => {
    const element = document.getElementById('agent');
    const header = document.querySelector('.site-header');
    if (!element) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      setPastConsole(element.getBoundingClientRect().bottom < (header?.offsetHeight ?? 0));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // An answer asked from the panel also grows the agent at the top of the page. Chrome, Edge and Firefox keep the
  // visitor in place (scroll anchoring); Safari does not, so there the page is moved by the same height.
  React.useEffect(() => {
    if (typeof CSS !== 'undefined' && CSS.supports?.('overflow-anchor', 'auto')) return undefined;
    const element = document.getElementById('agent');
    if (!element || !('ResizeObserver' in window)) return undefined;
    let height = element.offsetHeight;
    const observer = new ResizeObserver(() => {
      const next = element.offsetHeight;
      const delta = next - height;
      height = next;
      const bottomBefore = element.getBoundingClientRect().top + next - delta;
      if (delta !== 0 && bottomBefore <= 0) window.scrollBy(0, delta);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const openSource = React.useCallback((source) => {
    trackEvent('chat_source_click', { source_id: source.id, section: source.section ?? 'proof' });
    const target = targetForSource(source.id);
    if (target.project) {
      setFilter('all');
      setOpenProject(target.project);
      trackEvent('project_detail_view', { project_id: target.project, trigger: 'evidence' });
    }
    // Next frame: the project is open and, when the source came from the panel, the panel has closed.
    window.requestAnimationFrame(() => scrollToId(target.project ? `project-${target.project}` : target.section));
  }, [scrollToId]);

  const openPanel = (trigger, question) => {
    setPanelOpen(true);
    trackEvent('agent_panel_open', { trigger });
    if (question) session.runAsk(question);
    // The corner button says "Check my fit": with nothing asked yet, it opens ready for a job description.
    else if (!session.run) session.setMode('match');
  };

  // The hero button goes to the agent on the page, ready for a job description.
  const startFitCheck = (surface) => {
    trackEvent('agent_cta', { surface });
    session.setMode('match');
    scrollToId('agent');
    window.setTimeout(() => document.getElementById('agent-input')?.focus({ preventScroll: true }), reducedMotion() ? 0 : 450);
  };

  const closePanel = React.useCallback((how) => {
    setPanelOpen(false);
    trackEvent('agent_panel_close', { how });
  }, []);

  const openSourceFromPanel = (source) => {
    closePanel('source');
    openSource(source);
  };

  const askAgentAbout = (question, trigger) => openPanel(trigger, question);

  const trackLink = (label, url, section) => trackEvent('external_link_click', { link_label: label, link_url: url, section });
  const trackCv = (cv, section) => trackEvent('cv_download_click', { cv_language: cv.lang, cv_profile: cv.id, cv_file: cv.fileName, section });
  // The CV buttons follow the language picked in #askToTPM; the other main language stays one link away.
  const primaryCv = cvFor(lang === 'pt' ? 'pt' : 'en');
  const secondCv = cvFor(lang === 'pt' ? 'en' : 'pt');
  const downloadLabel = lang === 'pt' ? 'Baixar CV' : 'Download CV';

  const visibleProjects = filter === 'all' ? projectCards : projectCards.filter((project) => project.focus.includes(filter));

  const renderProject = (project) => {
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
            <button type="button" className="button button-agent" onClick={() => askAgentAbout(`Tell me about ${project.title}`, 'project')}>
              Ask #askToTPM about this project
            </button>
          </div>
        ) : null}
      </li>
    );
  };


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
        <a className="button button-small" href={cvHref(primaryCv.fileName)} download lang={primaryCv.lang} onClick={() => trackCv(primaryCv, 'header')}>{downloadLabel}</a>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-top">
            <h1 id="hero-title" className="hero-title">
              <span>Applied AI Engineer</span>
              <span>&amp; Agentic TPM</span>
            </h1>
            <div className="hero-body">
              <div className="hero-main">
                <p className="lede">I build AI on payments data and run agentic delivery for global engineering squads.</p>
                <p className="hero-facts">
                  Now <strong>Applied AI Engineer | Payments Data</strong> at Serasa Experian. 14+ years, {projectsDelivered} projects,
                  PSM III, remote from Brazil (UTC−3), open to nearshore, offshore and international roles.
                </p>
                <div className="hero-actions">
                  <a className="button button-primary" href={cvHref(primaryCv.fileName)} download lang={primaryCv.lang} onClick={() => trackCv(primaryCv, 'hero')}>{downloadLabel}</a>
                  <button type="button" className="button button-agent" onClick={() => startFitCheck('hero')}>Check my fit with #askToTPM</button>
                  <span className="hero-links">
                    {introLinks ? (
                      <button type="button" className="link-button" aria-haspopup="dialog" onClick={() => openIntro('hero')}>
                        {lang === 'pt' ? 'Minha apresentação em vídeo' : 'Watch my video intro'}
                      </button>
                    ) : null}
                    <a href={cvHref(secondCv.fileName)} download lang={secondCv.lang} onClick={() => trackCv(secondCv, 'hero')}>
                      {secondCv.lang === 'pt' ? 'CV em português' : 'CV in English'}
                    </a>
                    <a href={emailHref} onClick={() => trackLink('Email', 'mailto', 'hero')}>Email me</a>
                    <a href={contactLinks.linkedin} target="_blank" rel="noreferrer" onClick={() => trackLink('LinkedIn', contactLinks.linkedin, 'hero')}>LinkedIn</a>
                  </span>
                </div>
              </div>
              <div className="hero-proof">
                <h2 className="proof-title">Last 4 of my {projectsDelivered} projects</h2>
                <ul className="proof-list">
                  {lastFourProjects.map((row, index) => (
                    <li key={row.id}>
                      <button type="button" className={`proof-row${index === 0 ? ' is-now' : ''}`} onClick={() => openSource({ id: `project-${row.id}` })}>
                        <span className="proof-label">{row.label}</span>
                        <span className="proof-text">{withBold(row.text)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <a className="proof-more" href="#work" onClick={(event) => { event.preventDefault(); scrollToId('work'); }}>
                  See the 10 I keep ready to present
                </a>
              </div>
            </div>
          </div>
          {/* #askToTPM is the agent's name on LinkedIn posts; …/portfolio/#askToTPM lands here. */}
          <span id="askToTPM" className="anchor-alias" aria-hidden="true" />
          <AgentConsole session={session} lang={lang} onLangChange={setLang} onOpenSource={openSource} onTrack={trackEvent} quiet={panelOpen} />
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
                <button type="button" className="button button-agent" onClick={() => askAgentAbout(lang === 'pt' ? role.questionPt : role.question, `role_${role.id}`)}>
                  Ask #askToTPM about this
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="hands-on" className="section hands-on" aria-labelledby="hands-on-title">
          <div className="section-head">
            <h2 id="hands-on-title">Hands-on, with proof</h2>
            <p className="section-lede">
              I use the technologies on this page myself. Each line says where, so you can check it or ask #askToTPM about it.
            </p>
          </div>
          <table className="hands-on-table">
            <caption className="visually-hidden">Technologies I use hands-on, what I did with them and where to check</caption>
            <thead>
              <tr>
                <th scope="col">Stack</th>
                <th scope="col">What I did myself</th>
                <th scope="col">Where to check</th>
              </tr>
            </thead>
            <tbody>
              {handsOn.map((row) => {
                const card = projectCards.find((project) => `project-${project.id}` === row.proof);
                return (
                  <tr key={row.id}>
                    <th scope="row" className="hands-on-stack">{row.stack}</th>
                    <td className="hands-on-did">{row.did}</td>
                    <td className="hands-on-proof">
                      <button type="button" className="link-button" onClick={() => openSource({ id: row.proof })}>
                        {card ? `Project ${card.number}: ${card.category}` : row.proofLabel}
                      </button>
                      {row.code ? (
                        <a href={row.code} target="_blank" rel="noreferrer" onClick={() => trackLink(row.codeLabel, row.code, 'hands_on')}>{row.codeLabel}</a>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button
            type="button"
            className="button button-agent hands-on-ask"
            onClick={() => askAgentAbout(lang === 'pt' ? 'Quão hands-on ele é nas tecnologias que lista?' : 'How hands-on is he with the technologies he lists?', 'hands_on')}
          >
            Ask #askToTPM how hands-on I am
          </button>
        </section>

        <section id="work" className="section work" aria-labelledby="work-title">
          <span id="portfolio" className="anchor-alias" aria-hidden="true" />
          <div className="section-head">
            <h2 id="work-title">10 projects I can walk you through</h2>
            <p className="section-lede">
              Picked from the {projectsDelivered} projects I have delivered, the last four first. Each one has the context, my role, what I did
              and the results, and the numbers match my CV and #askToTPM.
            </p>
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
          {visibleProjects.some((project) => project.featured) ? (
            <ul className="work-list">{visibleProjects.filter((project) => project.featured).map(renderProject)}</ul>
          ) : null}
          {visibleProjects.some((project) => !project.featured) ? (
            <>
              <h3 className="work-more-title">More projects</h3>
              <p className="work-more-lede">Programs and earlier work, also on my CV and in #askToTPM.</p>
              <ul className="work-list work-list-more">{visibleProjects.filter((project) => !project.featured).map(renderProject)}</ul>
            </>
          ) : null}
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
            <li>
              {introLinks ? (
                <button type="button" className="link-button" aria-haspopup="dialog" onClick={() => openIntro('contact')}>Watch my video intro</button>
              ) : (
                <a href={contactLinks.loom} target="_blank" rel="noreferrer" onClick={() => trackEvent('loom_video_intent', { video_title: 'Introduction', section: 'contact' })}>Video introduction on Loom</a>
              )}
            </li>
          </ul>
          <div className="cv-block">
            <h3>Download my CV</h3>
            <p className="cv-note">
              Harvard format, ready for applicant tracking systems: one column, standard sections, plain text, 2 pages,
              with the same roles, dates and numbers as this page and LinkedIn.
            </p>
            <div className="cv-grid">
              {MAIN_CV_LANGUAGES.map((cvLang) => (
                <div key={cvLang} lang={cvLang}>
                  <h4>{cvLang === 'pt' ? 'Em português' : 'In English'}</h4>
                  <ul className="plain-list">
                    {cvFiles.filter((cv) => cv.lang === cvLang).map((cv) => (
                      <li key={cv.fileName}>
                        <a href={cvHref(cv.fileName)} download onClick={() => trackCv(cv, 'contact')}>{cv.title} (PDF)</a>
                        <span>{cv.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div>
                <h4>Also in</h4>
                <ul className="cv-languages">
                  {otherCvs.map((cv) => (
                    <li key={cv.fileName}>
                      <a href={cvHref(cv.fileName)} download lang={cv.lang} onClick={() => trackCv(cv, 'contact')}>{cv.language}</a>
                    </li>
                  ))}
                </ul>
                <p className="cv-note">{otherCvs[0].title} CV, the same content in {otherCvNames}.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Stays mounted under the open panel, so focus can return to it on close. */}
      {pastConsole ? (
        <button type="button" className="agent-launcher" aria-haspopup="dialog" onClick={() => openPanel('launcher')}>
          <span className="agent-launcher-name">#askToTPM</span>
          <span className="agent-launcher-action">{lang === 'pt' ? 'Ver minha aderência' : 'Check my fit'}</span>
        </button>
      ) : null}

      <AgentPanel open={panelOpen} onClose={closePanel} labelledBy="panel-agent-title">
        <AgentConsole
          session={session}
          lang={lang}
          onLangChange={setLang}
          onOpenSource={openSourceFromPanel}
          onTrack={trackEvent}
          onClose={closePanel}
          variant="panel"
          idPrefix="panel-"
        />
      </AgentPanel>

      {introReady ? (
        <IntroVideo
          open={introOpen}
          videos={introVideo.videos}
          lang={lang}
          onLangChange={setLang}
          onClose={closeIntro}
          onAsk={introToChat}
          onTrack={trackEvent}
          cv={primaryCv}
          links={{ linkedin: contactLinks.linkedin, github: contactLinks.github, email: emailHref }}
          onCv={(cv) => trackCv(cv, 'intro')}
          onLink={(label, url) => trackLink(label, url, 'intro')}
          onSection={(id) => window.requestAnimationFrame(() => scrollToId(id))}
        />
      ) : null}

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
