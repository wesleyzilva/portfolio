import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { askAgent, retrieve, tokenize, detectPortuguese } from './agent.js';
import { allFollowUpQuestions, knowledgeBase, suggestedQuestions } from './knowledge.js';

const ask = (question) => askAgent(question, { latency: 0 });

// ==========================================
// TESTES DE IDIOMA E SUPORTE PT
// ==========================================

test('detectPortuguese identifies Portuguese greetings and accented phrases correctly', () => {
  assert.equal(detectPortuguese('Olá! Tudo bem?'), true);
  assert.equal(detectPortuguese('Bom dia, gostaria de saber sobre a experiência em dados.'), true);
  assert.equal(detectPortuguese('Ele conhece AWS e Databricks?'), true);
  assert.equal(detectPortuguese('Hello, do you know AWS?'), false);
  assert.equal(detectPortuguese('What is his current role?'), false);
});

test('Portuguese greeting returns a welcoming response in Portuguese with lang pt', async () => {
  const answer = await ask('Olá!');
  assert.equal(answer.lang, 'pt');
assert.match(answer.text, /Com prazer ajudo|Olá! Eu sou o/);});

test('Portuguese question about AWS yields correct matching and Portuguese phrasing', async () => {
  const answer = await ask('Ele conhece AWS e projetos em nuvem?');
  assert.equal(answer.lang, 'pt');
  assert.match(answer.text, /Sim/);
  assert.ok(answer.sources.some((source) => source.id.startsWith('skills-cloud')));
});

test('Portuguese CV request returns ATS guidance in Portuguese with lang pt', async () => {
  const answer = await ask('Tem currículo em formato ATS?');
  assert.equal(answer.lang, 'pt');
  assert.match(answer.text, /compatível com ATS/);
  assert.ok(answer.downloads.length > 0);
});

test('Portuguese unknown input returns guided help in Portuguese with lang pt', async () => {
  const answer = await ask('qual a previsaum do tempo para hoje?');
  assert.equal(answer.lang, 'pt');
  assert.match(answer.text, /Com prazer ajudo na sua triagem!/);
  assert.ok(answer.bullets.some((line) => line.includes('wesley.zilva@gmail.com')));
});

// ==========================================
// TESTES DE REGRESSÃO ORIGINAIS (INGLÊS)
// ==========================================

test('knowledge base has unique chunk ids', () => {
  const ids = knowledgeBase.map((chunk) => chunk.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('QAWS is expanded into QA and AWS', () => {
  assert.deepEqual(tokenize('QAWS'), ['qa', 'aws']);
});

const AWS_EVIDENCE = (source) => source.id === 'project-cloud-migration' || source.id.startsWith('skills-cloud');

test('"he know QAWS projects?" shows a match percentage and QA-adjacent evidence', async () => {
  const answer = await ask('he know QAWS projects?');
  assert.equal(answer.matchPercent, 75);
  assert.match(answer.text, /^Yes(,| for) AWS/);
  assert.ok(answer.sources.some(AWS_EVIDENCE));
  assert.ok(answer.sources.some((source) => source.id === 'profile-quality'));
});

test('tool questions answer with a yes, 100% match and the project where the tool was used', async () => {
  const answer = await ask('Does he know AWS?');
  assert.match(answer.text, /^Yes/);
  assert.match(answer.text, /AWS/);
  assert.equal(answer.matchPercent, 100);
  assert.ok(AWS_EVIDENCE(answer.sources[0]), answer.sources[0].id);
});

test('"service now" resolves to ServiceNow in ITSM skills', async () => {
  const answer = await ask('service now');
  assert.equal(answer.sources[0].id, 'skills-itsm-incident-management');
  assert.match(answer.text, /^ServiceNow/);
});

test('partial matches never use negative wording', async () => {
  const answers = await Promise.all([
    ask('Does he know Rust and Kubernetes?'),
    ask('Does he know QA and AWS projects?'),
    ask('voltar'),
    ask('what is the weather today'),
  ]);
  answers.forEach((answer) => {
    const everything = [answer.text, ...answer.bullets].join(' ');
    assert.doesNotMatch(everything, /not found|couldn't find|don't know|partially|no experience/i);
  });
  assert.equal(answers[0].matchPercent, 50);
});

test('impact questions return headline numbers', async () => {
  const answer = await ask('What was his biggest measurable impact?');
  assert.equal(answer.sources[0].id, 'profile-impact');
  assert.ok(answer.bullets.some((line) => /1,?200/.test(line)));
  assert.ok(answer.bullets.some((line) => line.includes('checkout')), 'payments data result leads the impact answer');
});

test('availability questions use the availability chunk', async () => {
  const answer = await ask('Is he available for nearshore roles?');
  assert.equal(answer.sources[0].id, 'profile-availability');
});

test('unknown input gets a guided, positive reply with suggestions and contact', async () => {
  const answer = await ask('what is the weather today');
  assert.equal(answer.confidence, 'none');
  assert.ok(answer.suggestions.length > 0);
  assert.ok(answer.bullets.some((line) => line.includes('wesley.zilva@gmail.com')));
});

test('greetings do not trigger retrieval', async () => {
  const answer = await ask('hello');
  assert.equal(answer.confidence, 'smalltalk');
});

test('retrieve ranks the Databricks project first', () => {
  assert.equal(retrieve('databricks migration')[0].chunk.id, 'project-data-modernization');
});

test('CV requests return ATS downloads that exist in public/', async () => {
  const answer = await ask('Can I get an updated CV in ATS format?');
  assert.equal(answer.downloads.length, 2);
  answer.downloads.forEach((cv) => {
    assert.ok(fs.existsSync(path.join('public', cv.fileName)), `${cv.fileName} is missing from public/`);
  });
  assert.doesNotMatch([answer.text, ...answer.bullets].join(' '), /not found|couldn't find/i);
});

test('CV requests for an IT role list the IT Coordinator CV first', async () => {
  const answer = await ask('I need his resume for an IT Coordinator role');
  assert.equal(answer.downloads[0].id, 'it-coordinator');
  const agentic = await ask('send me his resume');
  assert.equal(agentic.downloads[0].id, 'agentic-tpm');
});

test('CV requests get the CV in English first, with the other languages one link away', async () => {
  const answer = await ask('Can I get his CV?');
  assert.deepEqual(answer.downloads.map((cv) => cv.fileName), ['WesleySilva_TPM_AIengineer_EN.pdf', 'WesleySilva_ITCoordinator_EN.pdf']);
  assert.deepEqual(answer.alsoIn.map((cv) => cv.lang), ['pt', 'es', 'fr', 'zh', 'ar', 'hi']);
  assert.match(answer.text, /Harvard Resume/);
  [...answer.downloads, ...answer.alsoIn].forEach((cv) => {
    assert.ok(fs.existsSync(path.join('public', cv.fileName)), `${cv.fileName} is missing from public/`);
  });
});

test('CV requests in Portuguese, or for Portuguese, get the Portuguese CV', async () => {
  const askedInPortuguese = await ask('Pode me mandar o currículo dele?');
  assert.equal(askedInPortuguese.lang, 'pt');
  assert.deepEqual(askedInPortuguese.downloads.map((cv) => cv.fileName), ['WesleySilva_TPM_AIengineer_PT.pdf', 'WesleySilva_ITCoordinator_PT.pdf']);
  assert.equal(askedInPortuguese.alsoIn[0].lang, 'en');
  assert.match(askedInPortuguese.downloads[0].label, /CV Harvard em português/);

  const askedForPortuguese = await ask('Do you have his resume in Portuguese?');
  assert.equal(askedForPortuguese.lang, 'en');
  assert.equal(askedForPortuguese.downloads[0].fileName, 'WesleySilva_TPM_AIengineer_PT.pdf');

  const chosenPortuguese = await askAgent('Can I get his CV?', { latency: 0, lang: 'pt' });
  assert.equal(chosenPortuguese.downloads[0].lang, 'pt');

  const englishFromPortuguese = await ask('Tem o CV em inglês?');
  assert.equal(englishFromPortuguese.lang, 'pt');
  assert.equal(englishFromPortuguese.downloads[0].fileName, 'WesleySilva_TPM_AIengineer_EN.pdf');
});

test('CV requests that name another language or write in its script get that CV', async () => {
  const cases = [
    ['Do you have the CV in Spanish?', 'es'],
    ['CV en français ?', 'fr'],
    ['Is there a Chinese version of his resume?', 'zh'],
    ['可以给我他的简历吗？', 'zh'],
    ['هل يمكنني الحصول على السيرة الذاتية؟', 'ar'],
    ['क्या मुझे उनका बायोडाटा मिल सकता है?', 'hi'],
  ];
  for (const [question, lang] of cases) {
    const answer = await ask(question);
    assert.equal(answer.downloads[0]?.lang, lang, question);
    assert.ok(!answer.alsoIn.some((cv) => cv.lang === lang), `${question}: ${lang} listed twice`);
    assert.ok(answer.alsoIn.some((cv) => cv.lang === 'en'), `${question}: English one link away`);
  }
  // The IT Coordinator CV comes in English and Portuguese only, so it comes along in English.
  const itInSpanish = await ask('IT Coordinator resume in Spanish');
  assert.deepEqual(itInSpanish.downloads.map((cv) => `${cv.lang}/${cv.id}`), ['en/it-coordinator', 'es/agentic-tpm']);
  assert.ok(itInSpanish.bullets.some((line) => /English and Portuguese/.test(line)));
});

test('certification and current role questions use the updated profile', async () => {
  const certs = await ask('Is he PSM certified?');
  assert.equal(certs.sources[0].id, 'profile-certifications');
  const current = await ask('What does he do currently?');
  assert.equal(current.sources[0].id, 'profile-current-role');
});

test('LatAm.AIgile brand question explains the brand without a match badge', async () => {
  const answer = await ask('What is LatAm.AIgile?');
  assert.equal(answer.sources[0].id, 'brand-latam-aigile');
  assert.equal(answer.matchPercent, null);
  assert.match(answer.text, /people/);
});

test('personal interests are presented as interests, never as CV skills', async () => {
  const cases = [
    ['Does he know n8n?', 'interest-automation'],
    ['Is he interested in healthcare or dentists?', 'interest-healthcare'],
    ['does he do trade?', 'interest-trading'],
    ['What is Wesley curious about outside work?', 'interests-overview'],
  ];
  for (const [question, expectedId] of cases) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, expectedId, question);
    assert.equal(answer.matchPercent, null, question);
    assert.doesNotMatch(answer.text, /^Yes/, question);
  }
});

test('language questions keep levels honest and mention learning goals', async () => {
  const answer = await ask('Does he speak Chinese?');
  assert.equal(answer.sources[0].id, 'profile-languages');
  assert.match(answer.text, /Elementary/);
  assert.doesNotMatch(answer.text, /^Yes/);
  assert.ok(answer.bullets.some((line) => /C2/.test(line)));
});

test('professional questions never surface personal interests as related', async () => {
  const ai = await ask('What AI projects has he delivered?');
  assert.ok(ai.sources.every((source) => source.type !== 'interest'));
  const latam = await ask('Has he worked in LATAM?');
  assert.notEqual(latam.sources[0].id, 'brand-latam-aigile');
});

const sampleQuestions = [
  'hi', 'thanks', 'teste', 'voltar', 'what is the weather today',
  'Does he know AWS?', 'he know QAWS projects?', 'service now', 'Can I get a resume?',
  'Is he available for nearshore roles?', 'How can I contact Wesley?', 'What is LatAm.AIgile?',
  'What is Wesley curious about outside work?', 'Does he speak Chinese?', 'What certifications does he hold?',
  'Does he know Databricks?', 'Tell me about the Six Sigma Empower program', 'Does he know Rust?',
];

test('every answer offers follow-up questions that differ from the one asked', async () => {
  for (const question of sampleQuestions) {
    const answer = await ask(question);
    assert.ok(answer.suggestions.length >= 2, `${question}: ${answer.suggestions.length} suggestions`);
    assert.equal(new Set(answer.suggestions).size, answer.suggestions.length, question);
    assert.ok(!answer.suggestions.includes(question), question);
  }
});

test('at least one follow-up stays in the context of the question', async () => {
  const aws = await ask('Does he know AWS?');
  assert.ok(aws.suggestions.some((item) => /vulnerability|Databricks|legacy/.test(item)), aws.suggestions.join(' | '));

  const brand = await ask('What is LatAm.AIgile?');
  assert.ok(brand.suggestions.some((item) => /AI projects|curious/.test(item)));

  const healthcare = await ask('Is Wesley interested in healthcare?');
  assert.ok(healthcare.suggestions.some((item) => /automation|curious|LatAm/.test(item)));

  const cv = await ask('Can I get an updated CV in ATS format?');
  assert.ok(cv.suggestions.some((item) => /current role|nearshore|certifications/.test(item)));
});

test('follow-ups skip questions already asked in the conversation', async () => {
  const history = ['What is his current role?', 'Is he available for nearshore roles?'];
  const answer = await askAgent('How can I contact Wesley?', { latency: 0, history });
  assert.ok(answer.suggestions.length >= 2);
  history.forEach((item) => assert.ok(!answer.suggestions.includes(item), item));
});

test('every suggested follow-up question is answerable from the CV', async () => {
  for (const question of [...allFollowUpQuestions, ...suggestedQuestions]) {
    const answer = await ask(question);
    assert.notEqual(answer.confidence, 'none', question);
    assert.ok(answer.sources.length > 0, question);
  }
});

test('education answers lead with the electrical engineering degree', async () => {
  for (const question of ['What is his education?', 'Does he have an electrical engineering degree?']) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, 'profile-education', question);
    assert.match(answer.text, /Electrical Engineering/);
  }
  const interest = await ask('Is he interested in electrical engineering and AI?');
  assert.equal(interest.sources[0].id, 'interest-engineering-ai');
  assert.equal(interest.matchPercent, null);
});

test('EdTech, teaching programming and gamification are grounded in real evidence', async () => {
  for (const question of ['Does he have EdTech experience?', 'Does he teach programming?', 'gamification']) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, 'profile-edtech', question);
    assert.doesNotMatch(answer.text, /^Yes/, question);
    assert.ok(answer.bullets.some((line) => /XBot/.test(line)), question);
    assert.ok(answer.bullets.some((line) => /gamified/i.test(line)), question);
  }
});

test('calendar and scheduling questions explain how to book time without inventing links', async () => {
  for (const question of ['calendar', 'How can I schedule an interview with Wesley?', 'Is he available for a call next week?']) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, 'profile-calendar', question);
    assert.ok(answer.bullets.some((line) => /wesley\.zilva@gmail\.com/.test(line)), question);
    assert.ok(answer.bullets.every((line) => !/calendly|zoom\.us|meet\.google/i.test(line)), question);
  }
  const plain = await ask('Is he available?');
  assert.equal(plain.sources[0].id, 'profile-availability');
});

test('compensation and start date questions point to a direct conversation', async () => {
  for (const question of ['What are his salary expectations?', 'What is his notice period?', 'When can he start?']) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, 'profile-compensation', question);
    assert.doesNotMatch(answer.text, /\$|R\$|\d{2,}k/i, question);
  }
});

test('agentic questions summarize what Wesley knows and the related projects', async () => {
  for (const question of ['What does he know about agentic delivery?', 'agentic projects']) {
    const answer = await ask(question);
    assert.equal(answer.sources[0].id, 'profile-agentic', question);
    for (const needle of [/MCP/, /Claude/, /LegalTech/, /#askToTPM/, /LatAm\.AIgile/]) {
      assert.ok(answer.bullets.some((line) => needle.test(line)), `${question}: ${needle}`);
    }
  }
});
test('a CV answer carries the short link and QR code that take the CV to a phone', async () => {
  const english = await ask('Can I get the updated CV (Harvard Resume)?');
  assert.equal(english.downloads[0].code, 'en');
  assert.equal(english.downloads[0].link, 'wesleyzilva.github.io/portfolio/cv/en');
  assert.match(english.downloads[0].label, /^Harvard Resume: Applied AI Engineer & Agentic TPM/);
  const it = await ask('Pode me mandar o CV de IT Coordinator?');
  assert.equal(it.downloads[0].code, 'pt-itc');
  // Recruiters still ask for an "ATS" CV: it gets the same answer.
  const ats = await ask('Can I get an updated CV in ATS format?');
  assert.equal(ats.downloads[0].fileName, 'WesleySilva_TPM_AIengineer_EN.pdf');
});
