// src/components/AgentConsole.jsx
// #askToTPM: an agent that answers from the CV, or checks a job description requirement by requirement.
// It sits below the first screen and, on request, in a panel; both show the same conversation.
import React from 'react';
import { askAgent } from '../chat/agent.js';
import { knowledgeBase } from '../chat/knowledge.js';
import { looksLikeJobPost, matchJob, SAMPLE_JOB, statusLabel, summarizeMatch } from '../chat/jobMatch.js';
import { contactLinks, focusRoles } from '../data/cvData.js';
import { Highlighted } from '../lib/highlight.jsx';

const BASE = import.meta.env.BASE_URL;
export const cvHref = (fileName) => `${BASE}${encodeURIComponent(fileName)}`;

const STEP_IDS = ['plan', 'retrieve', 'verify', 'answer'];

// The sample report shows one line of each status, computed by the same engine a pasted job goes through.
const SAMPLE_RESULT = matchJob(SAMPLE_JOB);
const SAMPLE_ROWS = ['evidence', 'adjacent', 'discuss']
  .map((status) => SAMPLE_RESULT.requirements.find((item, index) => item.status === status && (status !== 'evidence' || index > 0)))
  .filter(Boolean);

const COPY = {
  en: {
    title: '#askToTPM',
    headline: ['Paste your job description.', 'See how I fit.'],
    lede: '#askToTPM checks each requirement against my CV, links the proof and flags what to discuss, so you can decide faster.',
    trust: 'It runs in your browser: the job description stays with you, and answers come only from my CV.',
    inputLabel: 'Job description or question',
    placeholderAsk: 'Paste the job description here, or ask about my work',
    placeholderMatch: 'Paste the job description. One requirement per line works best.',
    ask: 'Ask',
    check: 'Check my fit',
    sample: 'Try a sample job',
    switchToAsk: 'Ask a question instead',
    askAbout: 'Or ask about',
    missions: [
      { id: 'applied-ai', label: 'Applied AI work', question: focusRoles[0].question },
      { id: 'tpm', label: 'Agentic TPM delivery', question: focusRoles[1].question },
      { id: 'hands-on', label: 'Hands-on depth', question: 'How hands-on is he with the technologies he lists?' },
      { id: 'last-four', label: 'Last 4 projects', question: 'What were his last four projects?' },
      { id: 'founder', label: 'Founder of DataSocIAl', question: 'What is DataSocIAl and what did he build as founder?' },
      { id: 'cv', label: 'Get the CV', question: 'Can I get the updated CV (Harvard Resume)?' },
    ],
    previewTitle: 'What you get, on a sample job',
    previewTotal: (evidence, total, overall) => `${evidence} of ${total} requirements with evidence, ${overall}% fit.`,
    previewMore: 'Plus a summary to paste into your ATS and the CV that fits the role.',
    previewRun: 'See the full sample report',
    sampleNote: 'This was a sample job. Paste yours in the box to check your role.',
    stepNames: { plan: 'Plan', retrieve: 'Retrieve', verify: 'Verify', answer: 'Answer' },
    traceLabel: 'What #askToTPM did',
    youAsked: 'You asked',
    covers: (percent) => `Your question is ${percent}% covered by the CV. Adjacent experience counts half.`,
    sources: 'Sources in the CV',
    next: 'Ask next',
    morePoints: (count) => `Show all ${count} points`,
    fewerPoints: 'Show fewer points',
    downloadCv: (label) => `Download ${label} (PDF)`,
    phoneTitle: 'On your phone',
    phoneHint: (title) => `Point the camera at the code: the ${title} CV opens on your phone.`,
    phoneAlt: (label) => `QR code that opens the ${label} on a phone`,
    alsoIn: 'Also in',
    cvIn: (cvLang) => (cvLang === 'pt' ? 'CV in Portuguese' : 'CV in English'),
    matchHeadline: (evidence, total) => `${evidence} of ${total} requirements have direct evidence in my CV`,
    coverage: (counts) => `${counts.evidence} with evidence, ${counts.adjacent} adjacent, ${counts.discuss} to discuss`,
    fit: (overall, counts) => `${overall}% overall fit: ${counts.evidence} with evidence, ${counts.adjacent} adjacent, ${counts.discuss} to discuss. Adjacent experience counts half.`,
    evidence: 'Evidence',
    closest: 'Closest experience',
    discussLine: 'Not in the CV yet. Ask me about it directly.',
    notInCv: 'Not in the CV',
    copy: 'Copy summary for your team',
    copied: 'Summary copied',
    emailRole: 'Email me about this role',
    noRequirements: 'I could not find requirements in that text. Paste the responsibilities and requirements of the job, one per line.',
    language: 'Language',
    close: 'Close',
    llm: 'Phrase answers with an on-device LLM (WebGPU, downloads a small model the first time)',
    error: '#askToTPM could not finish that search. Try again, or email me at wesley.zilva@gmail.com.',
    trace: {
      planAsk: (terms) => (terms.length ? `Looked for ${terms.join(', ')}` : 'Read the question'),
      planMatch: (count) => `Split the post into ${count} requirements`,
      retrieveAsk: (count) => `Read ${count} passage${count === 1 ? '' : 's'} from the CV`,
      retrieveMatch: () => `Searched ${knowledgeBase.length} CV passages for each requirement`,
      verifyAsk: (matched, total) => (total ? `${matched} of ${total} terms confirmed in the CV` : 'Kept to CV facts'),
      verifyMatch: (counts) => `${counts.evidence} with evidence, ${counts.adjacent} adjacent, ${counts.discuss} to discuss`,
      answerAsk: (sources) => `Answered with ${sources} source${sources === 1 ? '' : 's'}`,
      answerMatch: () => 'Report ready with the recommended CV',
    },
  },
  pt: {
    title: '#askToTPM',
    headline: ['Cole a descrição da vaga', 'e veja minha aderência.'],
    lede: 'O #askToTPM confere cada requisito no meu CV, mostra a prova e aponta o que vale conversar, para você decidir mais rápido.',
    trust: 'Roda no seu navegador: a descrição da vaga fica com você, e as respostas vêm só do meu CV.',
    inputLabel: 'Descrição da vaga ou pergunta',
    placeholderAsk: 'Cole aqui a descrição da vaga, ou pergunte sobre o meu trabalho',
    placeholderMatch: 'Cole a descrição da vaga. Um requisito por linha funciona melhor.',
    ask: 'Perguntar',
    check: 'Ver minha aderência',
    sample: 'Testar com uma vaga de exemplo',
    switchToAsk: 'Fazer uma pergunta',
    askAbout: 'Ou pergunte sobre',
    missions: [
      { id: 'applied-ai', label: 'Trabalho em IA aplicada', question: focusRoles[0].questionPt },
      { id: 'tpm', label: 'Entrega como Agentic TPM', question: focusRoles[1].questionPt },
      { id: 'hands-on', label: 'Profundidade hands-on', question: 'Quão hands-on ele é nas tecnologias que lista?' },
      { id: 'last-four', label: 'Últimos 4 projetos', question: 'Quais foram os últimos quatro projetos dele?' },
      { id: 'founder', label: 'Founder da DataSocIAl', question: 'O que é a DataSocIAl e o que ele construiu como founder?' },
      { id: 'cv', label: 'Baixar o CV', question: 'Posso baixar o currículo atualizado (Harvard Resume)?' },
    ],
    previewTitle: 'O que você recebe, numa vaga de exemplo',
    previewTotal: (evidence, total, overall) => `${evidence} de ${total} requisitos com evidência, aderência de ${overall}%.`,
    previewMore: 'E ainda um resumo para colar no seu ATS e o CV certo para a vaga.',
    previewRun: 'Ver o relatório completo do exemplo',
    sampleNote: 'Esta foi uma vaga de exemplo. Cole a sua na caixa para ver a sua vaga.',
    stepNames: { plan: 'Planejar', retrieve: 'Buscar', verify: 'Verificar', answer: 'Responder' },
    traceLabel: 'O que o #askToTPM fez',
    youAsked: 'Você perguntou',
    covers: (percent) => `O CV cobre ${percent}% da sua pergunta. Experiência próxima conta metade.`,
    sources: 'Fontes no CV',
    next: 'Pergunte também',
    morePoints: (count) => `Mostrar os ${count} pontos`,
    fewerPoints: 'Mostrar menos pontos',
    downloadCv: (label) => `Baixar ${label} (PDF)`,
    phoneTitle: 'No celular',
    phoneHint: (title) => `Aponte a câmera para o código: o CV de ${title} abre no seu celular.`,
    phoneAlt: (label) => `QR code que abre o ${label} no celular`,
    alsoIn: 'Também em',
    cvIn: (cvLang) => (cvLang === 'pt' ? 'CV em português' : 'CV em inglês'),
    matchHeadline: (evidence, total) => `${evidence} de ${total} requisitos têm evidência direta no meu CV`,
    coverage: (counts) => `${counts.evidence} com evidência, ${counts.adjacent} próximos, ${counts.discuss} para conversar`,
    fit: (overall, counts) => `Aderência geral de ${overall}%: ${counts.evidence} com evidência, ${counts.adjacent} próximos, ${counts.discuss} para conversar. Experiência próxima conta metade.`,
    evidence: 'Evidência',
    closest: 'Experiência mais próxima',
    discussLine: 'Ainda não está no CV. Fale comigo sobre isso.',
    notInCv: 'Não está no CV',
    copy: 'Copiar resumo para o time',
    copied: 'Resumo copiado',
    emailRole: 'Enviar e-mail sobre a vaga',
    noRequirements: 'Não encontrei requisitos nesse texto. Cole as responsabilidades e os requisitos da vaga, um por linha.',
    language: 'Idioma',
    close: 'Fechar',
    llm: 'Redigir respostas com um LLM no navegador (WebGPU, baixa um modelo pequeno na primeira vez)',
    error: 'O #askToTPM não conseguiu concluir a busca. Tente de novo ou escreva para wesley.zilva@gmail.com.',
    trace: {
      planAsk: (terms) => (terms.length ? `Procurou ${terms.join(', ')}` : 'Leu a pergunta'),
      planMatch: (count) => `Dividiu a vaga em ${count} requisitos`,
      retrieveAsk: (count) => `Leu ${count} trecho${count === 1 ? '' : 's'} do CV`,
      retrieveMatch: () => `Buscou em ${knowledgeBase.length} trechos do CV para cada requisito`,
      verifyAsk: (matched, total) => (total ? `${matched} de ${total} termos confirmados no CV` : 'Ficou nos fatos do CV'),
      verifyMatch: (counts) => `${counts.evidence} com evidência, ${counts.adjacent} próximos, ${counts.discuss} para conversar`,
      answerAsk: (sources) => `Respondeu com ${sources} fonte${sources === 1 ? '' : 's'}`,
      answerMatch: () => 'Relatório pronto com o CV recomendado',
    },
  },
};

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const hasWebGpu = () => typeof navigator !== 'undefined' && 'gpu' in navigator;

function Trace({ c, run, busy, step }) {
  const current = busy ? STEP_IDS.indexOf(step) : run ? STEP_IDS.length : -1;
  const details = (() => {
    if (!run || busy) return {};
    if (run.kind === 'match') {
      return {
        plan: c.trace.planMatch(run.result.requirements.length),
        retrieve: c.trace.retrieveMatch(),
        verify: c.trace.verifyMatch(run.result.counts),
        answer: c.trace.answerMatch(),
      };
    }
    const trace = run.result.trace ?? {};
    const terms = trace.terms ?? [];
    return {
      plan: c.trace.planAsk(terms),
      retrieve: c.trace.retrieveAsk(trace.retrieved?.length ?? run.result.sources.length),
      verify: c.trace.verifyAsk((trace.matched?.length ?? 0) + (trace.adjacent?.length ?? 0), terms.length),
      answer: c.trace.answerAsk(run.result.sources.length),
    };
  })();

  return (
    <ol className="trace" aria-label={c.traceLabel}>
      {STEP_IDS.map((id, index) => {
        const state = index < current ? 'done' : index === current ? 'active' : 'pending';
        return (
          <li key={id} className={`trace-step is-${state}`}>
            <span className="trace-dot" aria-hidden="true" />
            <span className="trace-name">{c.stepNames[id]}</span>
            {details[id] ? <span className="trace-detail">{details[id]}</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

const VISIBLE_POINTS = 4;

function AnswerView({ c, run, onAsk, onOpenSource, onDownload, busy }) {
  const answer = run.result;
  // CV buttons speak the language of the answer, so a question in Portuguese gets "Baixar…" even with the console in English.
  const said = COPY[answer.lang] ?? c;
  const stems = answer.trace?.highlight ?? [];
  const [expanded, setExpanded] = React.useState(false);
  const points = answer.bullets ?? [];
  const shownPoints = expanded ? points : points.slice(0, VISIBLE_POINTS);
  return (
    <article className="answer">
      <p className="answer-question">
        <span>{c.youAsked}:</span> {run.question}
      </p>
      <p className="answer-lead"><Highlighted text={answer.text} stems={stems} /></p>
      {typeof answer.matchPercent === 'number' ? <p className="answer-fit">{c.covers(answer.matchPercent)}</p> : null}
      {answer.downloads?.length ? (
        <div className="answer-downloads">
          {answer.downloads.map((cv) => (
            <a key={cv.fileName} className="button button-primary" href={cvHref(cv.fileName)} download onClick={() => onDownload(cv, 'agent')}>
              {said.downloadCv(cv.label)}
            </a>
          ))}
        </div>
      ) : null}
      {answer.downloads?.[0]?.code ? (
        // On a computer, the recruiter takes the CV to a phone with the camera. Hidden on phones and tablets.
        <figure className="answer-qr">
          <img
            src={`${import.meta.env.BASE_URL}cv/${answer.downloads[0].code}/qr.svg`}
            width="104"
            height="104"
            alt={said.phoneAlt(answer.downloads[0].label)}
            loading="lazy"
          />
          <figcaption>
            <strong>{said.phoneTitle}</strong>
            <span>{said.phoneHint(answer.downloads[0].title)}</span>
            <span className="answer-qr-link">{answer.downloads[0].link}</span>
          </figcaption>
        </figure>
      ) : null}
      {answer.alsoIn?.length ? (
        <div className="answer-row">
          <span className="answer-row-label">{said.alsoIn}</span>
          <div className="answer-row-items">
            {answer.alsoIn.map((cv) => (
              <a
                key={cv.fileName}
                className="link-button"
                href={cvHref(cv.fileName)}
                download
                lang={cv.lang}
                aria-label={said.downloadCv(cv.label)}
                onClick={() => onDownload(cv, 'agent_also_in')}
              >
                {cv.language}
              </a>
            ))}
          </div>
        </div>
      ) : null}
      {points.length ? (
        <ul className="answer-points">
          {shownPoints.map((item) => (
            <li key={item}><Highlighted text={item} stems={stems} /></li>
          ))}
        </ul>
      ) : null}
      {points.length > VISIBLE_POINTS ? (
        <p className="answer-more">
          <button type="button" className="link-button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
            {expanded ? c.fewerPoints : c.morePoints(points.length)}
          </button>
        </p>
      ) : null}
      {answer.sources?.length ? (
        <div className="answer-row">
          <span className="answer-row-label">{c.sources}</span>
          <div className="answer-row-items">
            {answer.sources.map((source) => (
              <button key={source.id} type="button" className="link-button" onClick={() => onOpenSource(source)}>
                {source.title}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {answer.suggestions?.length ? (
        <div className="answer-row">
          <span className="answer-row-label">{c.next}</span>
          <div className="answer-row-items">
            {answer.suggestions.map((question) => (
              <button key={question} type="button" className="chip" disabled={busy} onClick={() => onAsk(question)}>
                {question}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}

// How many requirements have evidence, adjacent experience or need a conversation, as one bar.
function Coverage({ c, counts }) {
  return (
    <div className="coverage" role="img" aria-label={c.coverage(counts)}>
      {['evidence', 'adjacent', 'discuss'].map((status) => (counts[status] ? (
        <span key={status} className={`coverage-part is-${status}`} style={{ flexGrow: counts[status] }} />
      ) : null))}
    </div>
  );
}

function MatchView({ c, lang, run, onOpenSource, onDownload, onTrack }) {
  const { result } = run;
  const [copied, setCopied] = React.useState(false);
  const total = result.requirements.length;

  if (total === 0) {
    return <p className="answer-lead">{c.noRequirements}</p>;
  }

  const summary = summarizeMatch(result, { lang });
  const mailto = `mailto:${contactLinks.email}?subject=${encodeURIComponent(lang === 'pt' ? 'Vaga para Wesley Silva' : 'Role for Wesley Silva')}&body=${encodeURIComponent(summary.slice(0, 1600))}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const area = document.createElement('textarea');
      area.value = summary;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    onTrack('job_match_copy', { requirements: total });
  };

  return (
    // The pasted job description stays out of session replays.
    <article className="match" data-clarity-mask="true">
      {run.sample ? <p className="match-sample">{c.sampleNote}</p> : null}
      <h3 className="match-headline">{c.matchHeadline(result.counts.evidence, total)}</h3>
      <Coverage c={c} counts={result.counts} />
      <p className="match-fit">{c.fit(result.overall, result.counts)}</p>
      <ul className="match-list">
        {result.requirements.map((item) => {
          // Generic words around a missing technology are not proof, so only synonym-based experience is shown.
          const sources = item.genericOnly ? item.adjacentEvidence : item.evidence.length ? item.evidence : item.adjacentEvidence;
          const missing = item.unmatched.map((label) => item.namedGaps?.find((gap) => gap.toLowerCase() === label.toLowerCase()) ?? label);
          return (
            <li key={item.line} className={`requirement is-${item.status}`}>
              <span className="requirement-status">{statusLabel(item.status, lang)}</span>
              <p className="requirement-text">
                <Highlighted text={item.line} stems={item.genericOnly ? [] : item.matchedStems} near={item.adjacentStems} />
              </p>
              {sources.length ? (
                <p className="requirement-evidence">
                  <span>{item.status === 'evidence' ? c.evidence : c.closest}:</span>{' '}
                  {sources.map((source) => (
                    <button key={source.id} type="button" className="link-button" onClick={() => onOpenSource(source)}>{source.title}</button>
                  ))}
                </p>
              ) : (
                <p className="requirement-evidence">{c.discussLine}</p>
              )}
              {missing.length ? <p className="requirement-missing">{c.notInCv}: {missing.join(', ')}</p> : null}
            </li>
          );
        })}
      </ul>
      <div className="match-actions">
        <a className="button button-primary" href={cvHref(result.cv.fileName)} download onClick={() => onDownload(result.cv, 'job_match')}>
          {c.downloadCv(lang === 'pt' ? result.cv.labelPt : result.cv.label)}
        </a>
        {result.cvAlt ? (
          <a className="button" href={cvHref(result.cvAlt.fileName)} download lang={result.cvAlt.lang} onClick={() => onDownload(result.cvAlt, 'job_match_alt')}>
            {c.cvIn(result.cvAlt.lang)}
          </a>
        ) : null}
        <button type="button" className="button" onClick={copy} aria-live="polite">{copied ? c.copied : c.copy}</button>
        <a className="button" href={mailto} onClick={() => onTrack('external_link_click', { link_label: 'Email about role', link_url: 'mailto', section: 'job_match' })}>
          {c.emailRole}
        </a>
      </div>
    </article>
  );
}

// A sample of the report, shown until the first question: the highlighter runs over each line once it is on screen.
function FitPreview({ c, lang, busy, onRun }) {
  const ref = React.useRef(null);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={ref} className={`fit-preview${seen ? ' is-seen' : ''}`}>
      <figcaption className="fit-preview-title">{c.previewTitle}</figcaption>
      <ul className="fit-preview-list">
        {SAMPLE_ROWS.map((item, index) => (
          <li key={item.line} className={`requirement is-${item.status}`} style={{ '--i': index }}>
            <span className="requirement-status">{statusLabel(item.status, lang)}</span>
            <p className="requirement-text">
              <Highlighted text={item.line} stems={item.genericOnly ? [] : item.matchedStems} near={item.adjacentStems} />
            </p>
            {item.namedGaps.length ? <p className="requirement-missing">{c.notInCv}: {item.namedGaps.join(', ')}</p> : null}
          </li>
        ))}
      </ul>
      <p className="fit-preview-total">
        {c.previewTotal(SAMPLE_RESULT.counts.evidence, SAMPLE_RESULT.requirements.length, SAMPLE_RESULT.overall)}
      </p>
      <p className="fit-preview-more">{c.previewMore}</p>
      <button type="button" className="link-button" disabled={busy} onClick={onRun}>{c.previewRun}</button>
    </figure>
  );
}

// Shared conversation state, so the agent on the page and the #askToTPM panel show the same run.
export function useAgentSession({ lang, onTrack }) {
  const [mode, setMode] = React.useState('ask');
  const [draft, setDraft] = React.useState('');
  const [run, setRun] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [step, setStep] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [useLocalLlm, setUseLocalLlm] = React.useState(false);
  const historyRef = React.useRef([]);
  const busyRef = React.useRef(false);

  const begin = () => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setFailed(false);
    return true;
  };

  const finish = () => {
    busyRef.current = false;
    setBusy(false);
    setStep(null);
  };

  const runAsk = React.useCallback(async (raw) => {
    const question = raw.trim();
    if (!question || !begin()) return;
    setMode('ask');
    setStep('plan');
    try {
      const result = await askAgent(question, {
        lang,
        history: historyRef.current,
        useLocalLlm,
        latency: prefersReducedMotion() ? 0 : 0.55,
        onStep: setStep,
      });
      setRun({ kind: 'answer', question, result });
      historyRef.current = [...historyRef.current, question];
      onTrack('chat_question', {
        question_length: question.length,
        confidence: result.confidence,
        match_percent: result.matchPercent ?? -1,
        top_source: result.sources[0]?.id ?? 'none',
        engine_mode: useLocalLlm ? 'webgpu_llm' : 'deterministic_rag',
        lang,
      });
    } catch {
      setFailed(true);
    } finally {
      finish();
    }
  }, [lang, onTrack, useLocalLlm]);

  const runMatch = React.useCallback(async (text, { sample = false, surface = 'composer' } = {}) => {
    if (!text.trim() || !begin()) return;
    setMode('match');
    const pause = prefersReducedMotion() ? 0 : 380;
    try {
      setStep('plan');
      await wait(pause);
      setStep('retrieve');
      const result = matchJob(text);
      await wait(pause);
      setStep('verify');
      await wait(pause);
      setStep('answer');
      await wait(pause / 2);
      setRun({ kind: 'match', question: text, result, sample });
      onTrack('job_match_run', {
        requirements: result.requirements.length,
        overall: result.overall ?? -1,
        evidence: result.counts.evidence,
        cv: result.cv.id,
        cv_lang: result.cv.lang,
        sample,
        surface,
        lang,
      });
    } catch {
      setFailed(true);
    } finally {
      finish();
    }
  }, [lang, onTrack]);

  return { mode, setMode, draft, setDraft, run, busy, step, failed, useLocalLlm, setUseLocalLlm, runAsk, runMatch };
}

function AgentConsole({ session, lang, onLangChange, onOpenSource, onTrack, variant = 'inline', idPrefix = '', onClose, quiet = false }) {
  const c = COPY[lang] ?? COPY.en;
  const { mode, setMode, draft, setDraft, run, busy, step, failed, useLocalLlm, setUseLocalLlm, runAsk, runMatch } = session;
  const inputRef = React.useRef(null);
  const titleId = `${idPrefix}agent-title`;
  const inputId = `${idPrefix}agent-input`;
  const missionsId = `${idPrefix}agent-missions`;
  // An empty box invites a job description; a short question turns the button into "Ask".
  const wantsMatch = mode === 'match' || draft.trim() === '' || looksLikeJobPost(draft);
  const inPanel = variant === 'panel';
  const hasRun = Boolean(run || busy || failed);

  const onDownload = React.useCallback((cv, section) => {
    onTrack('cv_download_click', { cv_language: cv.lang ?? cv.label, cv_file: cv.fileName, section });
  }, [onTrack]);

  const submit = (event) => {
    event.preventDefault();
    if (draft.trim() === '') {
      setMode('match');
      inputRef.current?.focus();
      return;
    }
    if (wantsMatch) {
      runMatch(draft, { surface: variant });
    } else {
      runAsk(draft);
      setDraft('');
    }
  };

  // The sample runs without filling the box, so the box stays ready for the recruiter's own job.
  const runSample = (from) => runMatch(SAMPLE_JOB, { sample: true, surface: `${variant}_${from}` });

  const startMission = (mission) => {
    onTrack('agent_mission', { mission: mission.id, lang, surface: variant });
    runAsk(mission.question);
  };

  const output = (
    <>
      {run || busy ? <Trace c={c} run={run} busy={busy} step={step} /> : null}
      {/* While the panel is open, only the panel announces new answers. */}
      <div className="console-output" aria-live={quiet ? 'off' : 'polite'} aria-busy={busy}>
        {failed ? <p className="answer-lead">{c.error}</p> : null}
        {!failed && run?.kind === 'answer' ? (
          <AnswerView key={run.question} c={c} run={run} busy={busy} onAsk={runAsk} onOpenSource={onOpenSource} onDownload={onDownload} />
        ) : null}
        {!failed && run?.kind === 'match' ? (
          <MatchView key={run.question} c={c} lang={lang} run={run} onOpenSource={onOpenSource} onDownload={onDownload} onTrack={onTrack} />
        ) : null}
      </div>
    </>
  );

  return (
    <section
      id={variant === 'inline' ? 'agent' : undefined}
      className={`console console-${variant}${hasRun ? ' has-run' : ''}`}
      aria-labelledby={titleId}
      lang={lang}
    >
      <div className="console-head">
        <h2 id={titleId} className="console-title">{c.title}</h2>
        <div className="console-tools">
          <div className="lang-switch" role="group" aria-label={c.language}>
            {['en', 'pt'].map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => {
                  if (code !== lang) onTrack('agent_language', { lang: code });
                  onLangChange(code);
                }}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          {onClose ? (
            <button type="button" className="button button-small" onClick={() => onClose('button')}>{c.close}</button>
          ) : null}
        </div>
      </div>

      {inPanel && hasRun ? null : (
        <div className="console-intro">
          <p className="console-headline">{c.headline.map((part) => <span key={part}>{part} </span>)}</p>
          <p className="console-lede">{c.lede}</p>
        </div>
      )}

      {/* In the panel the answer comes first and the composer follows it, like a chat. */}
      {inPanel ? output : null}

      <div className="console-main">
        <div className="console-compose">
          <form className="console-form" onSubmit={submit}>
            <label htmlFor={inputId} className="visually-hidden">{c.inputLabel}</label>
            <textarea
              id={inputId}
              ref={inputRef}
              value={draft}
              // A big paste area until there is a report to read; after it, the box stays small until something is pasted.
              rows={mode === 'match' && (draft !== '' || !run) ? 7 : 3}
              maxLength={mode === 'match' ? 6000 : 600}
              placeholder={mode === 'match' ? c.placeholderMatch : c.placeholderAsk}
              data-clarity-mask="true"
              onChange={(event) => setDraft(event.target.value)}
              onPaste={(event) => {
                if (looksLikeJobPost(event.clipboardData?.getData('text') ?? '')) setMode('match');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !wantsMatch) submit(event);
              }}
            />
            <div className="console-actions">
              <button type="submit" className="button button-primary" disabled={busy}>
                {wantsMatch ? c.check : c.ask}
              </button>
              <button type="button" className="button" disabled={busy} onClick={() => runSample('button')}>{c.sample}</button>
              {mode === 'match' ? (
                <button type="button" className="link-button" onClick={() => setMode('ask')}>{c.switchToAsk}</button>
              ) : null}
            </div>
          </form>
          <p className="console-trust">{c.trust}</p>

          <div className="missions" role="group" aria-labelledby={missionsId}>
            <span id={missionsId} className="missions-label">{c.askAbout}</span>
            {c.missions.map((mission) => (
              <button key={mission.id} type="button" className="chip" disabled={busy} onClick={() => startMission(mission)}>
                {mission.label}
              </button>
            ))}
          </div>
        </div>

        {hasRun ? null : <FitPreview c={c} lang={lang} busy={busy} onRun={() => runSample('preview')} />}
      </div>

      {inPanel ? null : output}

      {hasWebGpu() ? (
        <label className="llm-toggle">
          <input type="checkbox" checked={useLocalLlm} onChange={(event) => setUseLocalLlm(event.target.checked)} />
          <span>{c.llm}</span>
        </label>
      ) : null}
    </section>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

// The #askToTPM panel: opened only by the visitor, closes with Esc, keeps focus inside and returns it on close.
// The intro video uses the same dialog with its own classes.
export function AgentPanel({ open, onClose, labelledBy, children, className = 'agent-panel', backdropClassName = 'agent-panel-backdrop' }) {
  const panelRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    const previous = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    // With a mouse, the visitor can type at once. On touch screens the keyboard would cover the answer, so focus the panel.
    const input = panel?.querySelector('textarea');
    if (input && window.matchMedia?.('(pointer: fine)').matches) input.focus({ preventScroll: true });
    else panel?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose('escape');
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((item) => item.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!panel.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      // preventScroll: when the visitor picked a source, the page is about to move to it.
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className={backdropClassName} aria-hidden="true" onClick={() => onClose('backdrop')} />
      <div className={className} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} ref={panelRef}>
        {children}
      </div>
    </>
  );
}

export default AgentConsole;
