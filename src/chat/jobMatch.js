// src/chat/jobMatch.js
// Checks a job description against Wesley's CV, one requirement at a time.
// Every match points to evidence in the CV; anything without evidence is marked "to discuss", never invented.
import { assessRequirement, tokenize } from './agent.js';
import { cvDownloadOptions } from './knowledge.js';

// Job-post boilerplate that says nothing about the skills being asked for.
const BOILERPLATE = new Set(tokenize([
  'year years yr yrs ability able excellent strong solid deep proven demonstrated track record',
  'required requirement requirements preferred preference plus nice bonus must should',
  'responsibilities responsibility responsible qualifications qualification ideal candidate candidates',
  'role roles position positions job opening looking seeking join opportunity company',
  'including include includes etc across within through least minimum understanding knowledge',
  'environment environments fast paced passionate excited motivated self starter detail oriented',
  'other others related relevant similar equivalent new help helping drive driving own owning',
  'ensure ensuring partner partnering closely collaborate collaborating level senior junior mid',
  'principal staff head plus day days week weeks world class mission based',
  // Verbs describe the work, not the skill being asked for.
  'analyze analyse analyzing design designing build building develop developing implement implementing',
  'create creating ship shipping deliver delivering support supporting maintain maintaining improve improving',
  'define defining write writing run running work working make making bring bringing',
].join(' ')));

const IT_ROLE_CASE = /\bIT (Coordinator|Manager|Operations|Lead)\b/;
const IT_ROLE_ANY = /\b(itil|itsm|service desk|incident management|it coordinator|coordenador de ti)\b/i;

export const STATUS_THRESHOLDS = { evidence: 0.67, adjacent: 0.34 };

export const statusFor = (score) => {
  if (score >= STATUS_THRESHOLDS.evidence) return 'evidence';
  if (score >= STATUS_THRESHOLDS.adjacent) return 'adjacent';
  return 'discuss';
};

// Splits pasted text into requirement lines: bullets, numbered items and sentences.
export const splitRequirements = (text, { max = 16 } = {}) => {
  const seen = new Set();
  return text
    .replace(/\r/g, '')
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.;!?])\s+(?=[A-Z])|\s+[•▪◦]\s+/))
    .map((line) => line.replace(/^[\s•▪◦\-*–—\d.)(]+/, '').replace(/\s+/g, ' ').trim())
    .filter((line) => line.split(' ').length >= 3 && line.length <= 400 && !/:$/.test(line))
    .filter((line) => {
      const key = line.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max);
};

export const looksLikeJobPost = (text) => {
  const trimmed = text.trim();
  return trimmed.split(/\n+/).filter((line) => line.trim()).length >= 3 || trimmed.length >= 280;
};

export const recommendedCv = (text) => {
  const wantsIt = IT_ROLE_CASE.test(text) || IT_ROLE_ANY.test(text);
  return cvDownloadOptions.find((cv) => cv.id === (wantsIt ? 'it-coordinator' : 'agentic-tpm')) ?? cvDownloadOptions[0];
};

export const matchJob = (text) => {
  const requirements = splitRequirements(text)
    .map((line) => ({ line, ...assessRequirement(line, { ignore: BOILERPLATE }) }))
    .filter((item) => item.termCount > 0)
    .map((item) => ({ ...item, status: statusFor(item.score) }));

  const counts = { evidence: 0, adjacent: 0, discuss: 0 };
  requirements.forEach((item) => { counts[item.status] += 1; });

  const overall = requirements.length === 0
    ? null
    : Math.round((requirements.reduce((sum, item) => sum + item.score, 0) / requirements.length) * 100);

  const sourceHits = new Map();
  requirements
    .filter((item) => item.status === 'evidence')
    .flatMap((item) => item.evidence)
    .forEach((source) => sourceHits.set(source.id, { source, count: (sourceHits.get(source.id)?.count ?? 0) + 1 }));
  const strongestEvidence = [...sourceHits.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((entry) => entry.source);

  return { requirements, counts, overall, strongestEvidence, cv: recommendedCv(text) };
};

const STATUS_LABELS = {
  en: { evidence: 'Evidence in CV', adjacent: 'Adjacent experience', discuss: 'To discuss' },
  pt: { evidence: 'Evidência no CV', adjacent: 'Experiência próxima', discuss: 'Para conversar' },
};

export const statusLabel = (status, lang = 'en') => (STATUS_LABELS[lang] ?? STATUS_LABELS.en)[status];

// Plain-text summary a recruiter can paste into ATS notes or an email.
export const summarizeMatch = (result, { lang = 'en', siteUrl = 'https://wesleyzilva.github.io/portfolio/' } = {}) => {
  const isPt = lang === 'pt';
  const total = result.requirements.length;
  const lines = [
    isPt
      ? `Wesley Silva (Applied AI Engineer & Agentic TPM): ${result.counts.evidence} de ${total} requisitos com evidência direta no CV, aderência ${result.overall}%.`
      : `Wesley Silva (Applied AI Engineer & Agentic TPM): ${result.counts.evidence} of ${total} requirements with direct evidence in the CV, ${result.overall}% fit.`,
    '',
    ...result.requirements.map((item) => {
      const source = item.evidence[0]?.title ?? item.adjacentEvidence[0]?.title;
      return `- [${statusLabel(item.status, lang)}] ${item.line}${source ? ` (${isPt ? 'fonte' : 'source'}: ${source})` : ''}`;
    }),
    '',
    `${isPt ? 'CV recomendado' : 'Recommended CV'}: ${result.cv.label} (${siteUrl}${encodeURIComponent(result.cv.fileName)})`,
    `${isPt ? 'Portfólio' : 'Portfolio'}: ${siteUrl}`,
    `${isPt ? 'Verificado com o #askToTPM' : 'Checked with #askToTPM'}: ${siteUrl}#askToTPM`,
    'Contact: wesley.zilva@gmail.com',
  ];
  return lines.join('\n');
};
