import test from 'node:test';
import assert from 'node:assert/strict';
import { matchJob, namedGaps, splitRequirements, summarizeMatch, looksLikeJobPost, looksPortuguese, statusFor, SAMPLE_JOB } from './jobMatch.js';
import { askAgent } from './agent.js';

const APPLIED_AI_JOB = `Applied AI Engineer, Payments
About the role:
- Build LLM-based recommendation systems for payment journeys
- Analyze checkout funnels with Databricks and Amplitude
- Design RAG pipelines and agentic workflows with MCP
- Python and SQL in production
- Experience with Datadog observability
- Strong communication with global stakeholders`;

test('job posts are split into requirement lines, without headings', () => {
  const lines = splitRequirements(APPLIED_AI_JOB);
  assert.ok(lines.includes('Build LLM-based recommendation systems for payment journeys'));
  assert.ok(lines.every((line) => !line.endsWith(':')));
  assert.ok(lines.length >= 6);
});

test('an Applied AI payments job finds direct evidence for most requirements', () => {
  const result = matchJob(APPLIED_AI_JOB);
  assert.ok(result.overall >= 60, `overall ${result.overall}`);
  assert.ok(result.counts.evidence >= 4, JSON.stringify(result.counts));
  const llm = result.requirements.find((item) => item.line.startsWith('Build LLM-based'));
  assert.equal(llm.status, 'evidence');
  assert.ok(llm.evidence.length > 0);
  assert.equal(result.cv.id, 'agentic-tpm');
});

test('technology that is not in the CV is marked to discuss, never as evidence', () => {
  const result = matchJob('Expert in Rust and embedded firmware for automotive ECUs\nShip Kotlin Multiplatform apps');
  assert.ok(result.requirements.length > 0);
  result.requirements.forEach((item) => {
    assert.ok(!item.matched.some((term) => /rust|kotlin|firmware/i.test(term)), item.line);
  });
  assert.ok(result.requirements.every((item) => item.status !== 'evidence'));
});

test('a named technology missing from the CV keeps the line out of evidence', () => {
  const result = matchJob('Applied AI Engineer\nNice to have: Rust for low-latency services\nBuild APIs with GraphQL and Kafka');
  const rust = result.requirements.find((item) => item.line.includes('Rust'));
  assert.equal(rust.status, 'discuss', 'only generic words match around Rust');
  assert.deepEqual(rust.namedGaps, ['Rust']);
  assert.equal(rust.genericOnly, true);
  const graphql = result.requirements.find((item) => item.line.includes('GraphQL'));
  assert.equal(graphql.status, 'adjacent', 'Kafka is in the CV, GraphQL is not');
  assert.deepEqual(graphql.namedGaps, ['GraphQL']);
  assert.ok(!summarizeMatch(result).includes('low adoption'), 'generic matches are not cited as a source');
  assert.deepEqual(namedGaps('Python and SQL in production', []), []);
  assert.deepEqual(namedGaps('Rust experience', ['rust']), [], 'the first word of a line is sentence case');
});

test('the sample job shows all three statuses, so the honesty is visible before anyone pastes a job', () => {
  const result = matchJob(SAMPLE_JOB);
  assert.ok(result.counts.evidence >= 4, JSON.stringify(result.counts));
  assert.ok(result.counts.adjacent >= 1, JSON.stringify(result.counts));
  assert.ok(result.counts.discuss >= 1, JSON.stringify(result.counts));
  assert.equal(result.cv.id, 'agentic-tpm');
});

test('personal interests never count as professional evidence', () => {
  const result = matchJob('Background in dentistry and orofacial harmonization clinics');
  result.requirements.forEach((item) => {
    assert.ok(item.evidence.every((source) => source.type !== 'interest'), item.line);
    assert.notEqual(item.status, 'evidence');
  });
});

test('IT coordination roles get the IT Coordinator CV', () => {
  const result = matchJob('IT Coordinator for a payments company\nRun ITIL incident management and vendor governance\nCoordinate squads and SLAs');
  assert.equal(result.cv.id, 'it-coordinator');
});

test('a job post in Portuguese gets the Portuguese CV, with the English one alongside', () => {
  const post = `Vaga: Engenheiro de IA Aplicada
- Experiência com Databricks e Python em dados de pagamentos
- Conhecimento em agentes de IA, RAG e MCP
- Inglês avançado e atuação com equipes remotas`;
  const result = matchJob(post);
  assert.equal(looksPortuguese(post), true);
  assert.equal(result.cv.fileName, 'WesleySilva_TPM_AIengineer_PT.pdf');
  assert.equal(result.cvAlt.fileName, 'WesleySilva_TPM_AIengineer_EN.pdf');
  assert.match(summarizeMatch(result, { lang: 'pt' }), /CV recomendado: CV Harvard em português/);

  const english = matchJob(APPLIED_AI_JOB);
  assert.equal(looksPortuguese(APPLIED_AI_JOB), false);
  assert.equal(english.cv.fileName, 'WesleySilva_TPM_AIengineer_EN.pdf');
  assert.equal(english.cvAlt.lang, 'pt');
});

test('the summary lists every requirement with its status and the CV link', () => {
  const result = matchJob(APPLIED_AI_JOB);
  const summary = summarizeMatch(result);
  assert.match(summary, /requirements with direct evidence/);
  assert.match(summary, /WesleySilva_TPM_AIengineer_EN\.pdf/);
  assert.match(summary, /Checked with #askToTPM: https:\/\/wesleyzilva\.github\.io\/portfolio\/#askToTPM/);
  assert.equal(summary.split('\n').filter((line) => line.startsWith('- [')).length, result.requirements.length);
  assert.match(summarizeMatch(result, { lang: 'pt' }), /requisitos com evidência direta/);
});

test('pasted job posts are recognised, short questions are not', () => {
  assert.equal(looksLikeJobPost(APPLIED_AI_JOB), true);
  assert.equal(looksLikeJobPost('Does he know Databricks?'), false);
  assert.equal(statusFor(1), 'evidence');
  assert.equal(statusFor(0.5), 'adjacent');
  assert.equal(statusFor(0), 'discuss');
});

test('the agent answers in English first and in Portuguese when asked or chosen', async () => {
  const english = await askAgent('What is his current role?', { latency: 0 });
  assert.equal(english.lang, 'en');
  const askedInPortuguese = await askAgent('Qual é o cargo atual dele?', { latency: 0 });
  assert.equal(askedInPortuguese.lang, 'pt');
  const chosenPortuguese = await askAgent('What is his current role?', { latency: 0, lang: 'pt' });
  assert.equal(chosenPortuguese.lang, 'pt');
  assert.ok(english.trace.retrieved.length > 0);
  assert.ok(Array.isArray(english.trace.highlight));
});
