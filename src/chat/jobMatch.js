// src/chat/jobMatch.js
// Checks a job description against Wesley's CV, one requirement at a time.
// Every match points to evidence in the CV; anything without evidence is marked "to discuss", never invented.
import { assessRequirement, tokenize } from './agent.js';
import { cvFor } from '../data/cvData.js';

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

// The sample job behind "Try a sample job" and the sample report. It keeps two honest gaps (Flink and Rust)
// so a recruiter sees that what is not in the CV is marked, never claimed.
export const SAMPLE_JOB = `Applied AI Engineer, Payments
- Build LLM-based recommendation systems for payment journeys
- Analyze checkout funnels with Databricks and Amplitude
- Design RAG pipelines and agentic workflows with MCP
- Run delivery with PI Planning across distributed squads
- Kubernetes and Terraform on AWS
- Event streaming with Kafka and Flink
- Nice to have: Rust for low-latency services`;

// Named tools and technologies in a line (Rust, GraphQL, AWS, C++). The first word of a line is skipped,
// because sentence case capitalizes it anyway.
const namedWords = (line) => {
  const words = [];
  for (const found of line.matchAll(/[A-Za-z][A-Za-z0-9+#.]*/g)) {
    const word = found[0].replace(/\.+$/, '');
    const first = line.slice(0, found.index).trim() === '';
    const named = /[A-Z]/.test(word.slice(1)) || /[0-9+#]/.test(word) || (!first && /^[A-Z]/.test(word));
    if (!named) continue;
    const [term] = tokenize(word);
    if (term && !words.some((entry) => entry.word === word)) words.push({ word, term });
  }
  return words;
};

// Named technologies of a line that the CV does not mention.
export const namedGaps = (line, unmatchedStems = []) => {
  const wanted = new Set(unmatchedStems);
  return namedWords(line).filter((entry) => wanted.has(entry.term)).map((entry) => entry.word);
};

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

// Words of a job post written in Portuguese (accents removed). Two or more of them make it a Portuguese post.
const PT_POST_WORDS = /\b(vaga|vagas|requisitos|responsabilidades|atividades|experiencia|conhecimento|conhecimentos|desejavel|desejaveis|diferenciais|graduacao|beneficios|atuar|atuacao|gestao|projetos|equipe|equipes|dados|pagamentos|seguranca|nuvem|ingles|avancado|remoto|contratacao)\b/g;

export const looksPortuguese = (text) => {
  const plain = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return new Set(plain.match(PT_POST_WORDS) ?? []).size >= 2;
};

// The CV that fits the post: the IT Coordinator CV for IT roles, the Applied AI Engineer & Agentic TPM CV otherwise,
// in the language of the post (Portuguese or English). The same profile in the other language comes along.
export const recommendedCv = (text) => {
  const profile = IT_ROLE_CASE.test(text) || IT_ROLE_ANY.test(text) ? 'it-coordinator' : 'agentic-tpm';
  const cvLang = looksPortuguese(text) ? 'pt' : 'en';
  return { cv: cvFor(cvLang, profile), cvAlt: cvFor(cvLang === 'pt' ? 'en' : 'pt', profile) };
};

export const matchJob = (text) => {
  const requirements = splitRequirements(text)
    .map((line) => ({ line, ...assessRequirement(line, { ignore: BOILERPLATE }) }))
    .filter((item) => item.termCount > 0)
    .map((item) => {
      const named = namedWords(item.line);
      const gaps = named.filter((entry) => item.unmatchedStems.includes(entry.term)).map((entry) => entry.word);
      const anchored = named.some((entry) => item.matchedStems.includes(entry.term));
      // A named technology the CV does not have keeps the line out of "evidence", however many generic words match:
      // adjacent at most when another named technology of the line is in the CV (Kafka, not Flink), to discuss otherwise.
      const score = gaps.length ? Math.min(item.score, anchored ? 0.5 : 0.2) : item.score;
      return { ...item, score, namedGaps: gaps, genericOnly: gaps.length > 0 && !anchored, status: statusFor(score) };
    });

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

  return { requirements, counts, overall, strongestEvidence, ...recommendedCv(text) };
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
      // Generic words around a missing technology are not proof, so they are not cited.
      const source = item.genericOnly ? item.adjacentEvidence[0]?.title : item.evidence[0]?.title ?? item.adjacentEvidence[0]?.title;
      return `- [${statusLabel(item.status, lang)}] ${item.line}${source ? ` (${isPt ? 'fonte' : 'source'}: ${source})` : ''}`;
    }),
    '',
    `${isPt ? 'CV recomendado' : 'Recommended CV'}: ${isPt ? result.cv.labelPt : result.cv.label} (${siteUrl}${encodeURIComponent(result.cv.fileName)})`,
    `${isPt ? 'Portfólio' : 'Portfolio'}: ${siteUrl}`,
    `${isPt ? 'Verificado com o #askToTPM' : 'Checked with #askToTPM'}: ${siteUrl}#askToTPM`,
    'Contact: wesley.zilva@gmail.com',
  ];
  return lines.join('\n');
};
