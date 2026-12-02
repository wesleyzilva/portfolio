// src/components/AgentConsole.jsx
// The home of the site: an agent that answers from the CV, or checks a job description requirement by requirement.
import React from 'react';
import { askAgent } from '../chat/agent.js';
import { knowledgeBase } from '../chat/knowledge.js';
import { looksLikeJobPost, matchJob, statusLabel, summarizeMatch } from '../chat/jobMatch.js';
import { contactLinks, focusRoles } from '../data/cvData.js';
import { Highlighted } from '../lib/highlight.jsx';

const BASE = import.meta.env.BASE_URL;
export const cvHref = (fileName) => `${BASE}${encodeURIComponent(fileName)}`;

const STEP_IDS = ['plan', 'retrieve', 'verify', 'answer'];

const SAMPLE_JOB = `Applied AI Engineer, Payments
- Build LLM-based recommendation systems for payment journeys
- Analyze checkout funnels with Databricks and Amplitude
- Design RAG pipelines and agentic workflows with MCP
- Run delivery with PI Planning across distributed squads
- Python and SQL in production
- Kubernetes and Terraform on AWS`;

const COPY = {
  en: {
    title: '#askToTPM',
    hint: 'My agent answers only from my CV and project cards. Anything it cannot back up is marked to discuss, never invented.',
    inputLabel: 'Your question or job description',
    placeholderAsk: 'Ask about my work, or paste a job description to check the fit',
    placeholderMatch: 'Paste the job description. One requirement per line works best.',
    ask: 'Ask',
    check: 'Check the fit',
    sample: 'Use a sample job',
    switchToMatch: 'Paste a job description',
    switchToAsk: 'Ask a question instead',
    missions: [
      { id: 'match', label: 'Check fit for a job' },
      { id: 'applied-ai', label: 'Applied AI work', question: focusRoles[0].question },
      { id: 'tpm', label: 'Agentic TPM delivery', question: focusRoles[1].question },
      { id: 'payments', label: 'Payments data results', question: 'What has he done with payments data?' },
      { id: 'founder', label: 'Founder of DataSocIAl', question: 'What is DataSocIAl and what did he build as founder?' },
      { id: 'cv', label: 'Get the CV', question: 'Can I get an updated CV in ATS format?' },
    ],
    stepNames: { plan: 'Plan', retrieve: 'Retrieve', verify: 'Verify', answer: 'Answer' },
    traceLabel: 'What #askToTPM did',
    example: 'Example question',
    youAsked: 'You asked',
    covers: (percent) => `Your question is ${percent}% covered by the CV. Adjacent experience counts half.`,
    sources: 'Sources in the CV',
    next: 'Ask next',
    morePoints: (count) => `Show all ${count} points`,
    fewerPoints: 'Show fewer points',
    downloadCv: (label) => `Download ${label} (PDF)`,
    matchHeadline: (evidence, total) => `${evidence} of ${total} requirements have direct evidence in my CV`,
    fit: (overall) => `Overall fit ${overall}%. Adjacent experience counts half.`,
    evidence: 'Evidence',
    closest: 'Closest experience',
    discussLine: 'Not in the CV yet. Ask me about it directly.',
    notInCv: 'Not in the CV',
    copy: 'Copy summary',
    copied: 'Summary copied',
    emailRole: 'Email me about this role',
    noRequirements: 'I could not find requirements in that text. Paste the responsibilities and requirements of the job, one per line.',
    language: 'Language',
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
    hint: 'Meu agente responde só com base no meu CV e nos projetos. O que não tiver evidência aparece como para conversar, nunca inventado.',
    inputLabel: 'Sua pergunta ou descrição da vaga',
    placeholderAsk: 'Pergunte sobre o meu trabalho, ou cole a descrição de uma vaga para ver a aderência',
    placeholderMatch: 'Cole a descrição da vaga. Um requisito por linha funciona melhor.',
    ask: 'Perguntar',
    check: 'Ver aderência',
    sample: 'Usar uma vaga de exemplo',
    switchToMatch: 'Colar uma descrição de vaga',
    switchToAsk: 'Fazer uma pergunta',
    missions: [
      { id: 'match', label: 'Ver aderência a uma vaga' },
      { id: 'applied-ai', label: 'Trabalho em IA aplicada', question: focusRoles[0].questionPt },
      { id: 'tpm', label: 'Entrega como Agentic TPM', question: focusRoles[1].questionPt },
      { id: 'payments', label: 'Resultados com dados de pagamentos', question: 'O que ele fez com dados de pagamentos?' },
      { id: 'founder', label: 'Founder da DataSocIAl', question: 'O que é a DataSocIAl e o que ele construiu como founder?' },
      { id: 'cv', label: 'Baixar o CV', question: 'Posso baixar o CV atualizado em formato ATS?' },
    ],
    stepNames: { plan: 'Planejar', retrieve: 'Buscar', verify: 'Verificar', answer: 'Responder' },
    traceLabel: 'O que o #askToTPM fez',
    example: 'Pergunta de exemplo',
    youAsked: 'Você perguntou',
    covers: (percent) => `O CV cobre ${percent}% da sua pergunta. Experiência próxima conta metade.`,
    sources: 'Fontes no CV',
    next: 'Pergunte também',
    morePoints: (count) => `Mostrar os ${count} pontos`,
    fewerPoints: 'Mostrar menos pontos',
    downloadCv: (label) => `Baixar ${label} (PDF)`,
    matchHeadline: (evidence, total) => `${evidence} de ${total} requisitos têm evidência direta no meu CV`,
    fit: (overall) => `Aderência geral ${overall}%. Experiência próxima conta metade.`,
    evidence: 'Evidência',
    closest: 'Experiência mais próxima',
    discussLine: 'Ainda não está no CV. Fale comigo sobre isso.',
    notInCv: 'Não está no CV',
    copy: 'Copiar resumo',
    copied: 'Resumo copiado',
    emailRole: 'Enviar e-mail sobre a vaga',
    noRequirements: 'Não encontrei requisitos nesse texto. Cole as responsabilidades e os requisitos da vaga, um por linha.',
    language: 'Idioma',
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
  const stems = answer.trace?.highlight ?? [];
  const [expanded, setExpanded] = React.useState(false);
  const points = answer.bullets ?? [];
  const shownPoints = expanded ? points : points.slice(0, VISIBLE_POINTS);
  return (
    <article className="answer">
      <p className="answer-question">
        <span>{run.example ? c.example : c.youAsked}:</span> {run.question}
      </p>
      <p className="answer-lead"><Highlighted text={answer.text} stems={stems} /></p>
      {typeof answer.matchPercent === 'number' ? <p className="answer-fit">{c.covers(answer.matchPercent)}</p> : null}
      {answer.downloads?.length ? (
        <div className="answer-downloads">
          {answer.downloads.map((cv) => (
            <a key={cv.id} className="button button-primary" href={cvHref(cv.fileName)} download onClick={() => onDownload(cv, 'agent')}>
              {c.downloadCv(cv.label)}
            </a>
          ))}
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
    <article className="match">
      <h3 className="match-headline">{c.matchHeadline(result.counts.evidence, total)}</h3>
      <p className="match-fit">{c.fit(result.overall)}</p>
      <ul className="match-list">
        {result.requirements.map((item) => (
          <li key={item.line} className={`requirement is-${item.status}`}>
            <span className="requirement-status">{statusLabel(item.status, lang)}</span>
            <p className="requirement-text">
              <Highlighted text={item.line} stems={item.matchedStems} near={item.adjacentStems} />
            </p>
            {item.evidence.length ? (
              <p className="requirement-evidence">
                <span>{c.evidence}:</span>{' '}
                {item.evidence.map((source) => (
                  <button key={source.id} type="button" className="link-button" onClick={() => onOpenSource(source)}>{source.title}</button>
                ))}
              </p>
            ) : item.adjacentEvidence.length ? (
              <p className="requirement-evidence">
                <span>{c.closest}:</span>{' '}
                {item.adjacentEvidence.map((source) => (
                  <button key={source.id} type="button" className="link-button" onClick={() => onOpenSource(source)}>{source.title}</button>
                ))}
              </p>
            ) : (
              <p className="requirement-evidence">{c.discussLine}</p>
            )}
            {item.unmatched.length ? <p className="requirement-missing">{c.notInCv}: {item.unmatched.join(', ')}</p> : null}
          </li>
        ))}
      </ul>
      <div className="match-actions">
        <a className="button button-primary" href={cvHref(result.cv.fileName)} download onClick={() => onDownload(result.cv, 'job_match')}>
          {c.downloadCv(result.cv.label)}
        </a>
        <button type="button" className="button" onClick={copy} aria-live="polite">{copied ? c.copied : c.copy}</button>
        <a className="button" href={mailto} onClick={() => onTrack('external_link_click', { link_label: 'Email about role', link_url: 'mailto', section: 'job_match' })}>
          {c.emailRole}
        </a>
      </div>
    </article>
  );
}

function AgentConsole({ lang, onLangChange, onOpenSource, onTrack, request }) {
  const c = COPY[lang] ?? COPY.en;
  const [mode, setMode] = React.useState('ask');
  const [draft, setDraft] = React.useState('');
  const [run, setRun] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [step, setStep] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [useLocalLlm, setUseLocalLlm] = React.useState(false);
  const [history, setHistory] = React.useState([]);
  const inputRef = React.useRef(null);
  const rootRef = React.useRef(null);

  const onDownload = React.useCallback((cv, section) => {
    onTrack('cv_download_click', { cv_language: cv.label, cv_file: cv.fileName, section });
  }, [onTrack]);

  // Example run so the first screen already shows what the agent does.
  React.useEffect(() => {
    let active = true;
    const question = lang === 'pt' ? focusRoles[0].questionPt : focusRoles[0].question;
    askAgent(question, { latency: 0, lang }).then((result) => {
      if (active) setRun((current) => (current && !current.example ? current : { kind: 'answer', question, result, example: true }));
    });
    return () => { active = false; };
  }, [lang]);

  const runAsk = React.useCallback(async (raw) => {
    const question = raw.trim();
    if (!question || busy) return;
    setBusy(true);
    setFailed(false);
    setStep('plan');
    try {
      const result = await askAgent(question, {
        lang,
        history,
        useLocalLlm,
        latency: prefersReducedMotion() ? 0 : 0.55,
        onStep: setStep,
      });
      setRun({ kind: 'answer', question, result, example: false });
      setHistory((items) => [...items, question]);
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
      setBusy(false);
      setStep(null);
    }
  }, [busy, history, lang, onTrack, useLocalLlm]);

  const runMatch = React.useCallback(async (text) => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setFailed(false);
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
      setRun({ kind: 'match', question: text, result, example: false });
      onTrack('job_match_run', {
        requirements: result.requirements.length,
        overall: result.overall ?? -1,
        evidence: result.counts.evidence,
        cv: result.cv.id,
        lang,
      });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      setStep(null);
    }
  }, [busy, lang, onTrack]);

  const submit = (event) => {
    event.preventDefault();
    if (mode === 'match' || looksLikeJobPost(draft)) {
      setMode('match');
      runMatch(draft);
    } else {
      runAsk(draft);
      setDraft('');
    }
  };

  const startMission = (mission) => {
    onTrack('agent_mission', { mission: mission.id, lang });
    if (mission.id === 'match') {
      setMode('match');
      window.setTimeout(() => inputRef.current?.focus(), 0);
      return;
    }
    setMode('ask');
    runAsk(mission.question);
  };

  // Questions sent from elsewhere on the page ("Ask #askToTPM about this").
  React.useEffect(() => {
    if (!request) return;
    rootRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    setMode('ask');
    runAsk(request.question);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  return (
    <section id="agent" className="console" ref={rootRef} aria-labelledby="agent-title">
      <div className="console-head">
        <h2 id="agent-title" className="console-title">{c.title}</h2>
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
      </div>
      <p className="console-hint">{c.hint}</p>

      <form className="console-form" onSubmit={submit}>
        <label htmlFor="agent-input" className="visually-hidden">{c.inputLabel}</label>
        <textarea
          id="agent-input"
          ref={inputRef}
          value={draft}
          rows={mode === 'match' ? 7 : 2}
          maxLength={mode === 'match' ? 6000 : 600}
          placeholder={mode === 'match' ? c.placeholderMatch : c.placeholderAsk}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && mode === 'ask' && !looksLikeJobPost(draft)) submit(event);
          }}
        />
        <div className="console-actions">
          <button type="submit" className="button button-primary" disabled={busy || draft.trim() === ''}>
            {mode === 'match' || looksLikeJobPost(draft) ? c.check : c.ask}
          </button>
          {mode === 'match' ? (
            <>
              <button type="button" className="button" disabled={busy} onClick={() => { setDraft(SAMPLE_JOB); runMatch(SAMPLE_JOB); }}>{c.sample}</button>
              <button type="button" className="link-button" onClick={() => setMode('ask')}>{c.switchToAsk}</button>
            </>
          ) : (
            <button type="button" className="link-button" onClick={() => { setMode('match'); inputRef.current?.focus(); }}>{c.switchToMatch}</button>
          )}
        </div>
      </form>

      <div className="missions" role="group" aria-label={c.title}>
        {c.missions.map((mission) => (
          <button key={mission.id} type="button" className="chip" disabled={busy} onClick={() => startMission(mission)}>
            {mission.label}
          </button>
        ))}
      </div>

      <Trace c={c} run={run} busy={busy} step={step} />

      <div className="console-output" aria-live="polite" aria-busy={busy}>
        {failed ? <p className="answer-lead">{c.error}</p> : null}
        {!failed && run?.kind === 'answer' ? (
          <AnswerView key={`${run.question}-${run.example}`} c={c} run={run} busy={busy} onAsk={runAsk} onOpenSource={onOpenSource} onDownload={onDownload} />
        ) : null}
        {!failed && run?.kind === 'match' ? (
          <MatchView key={run.question} c={c} lang={lang} run={run} onOpenSource={onOpenSource} onDownload={onDownload} onTrack={onTrack} />
        ) : null}
      </div>

      {hasWebGpu() ? (
        <label className="llm-toggle">
          <input type="checkbox" checked={useLocalLlm} onChange={(event) => setUseLocalLlm(event.target.checked)} />
          <span>{c.llm}</span>
        </label>
      ) : null}
    </section>
  );
}

export default AgentConsole;
