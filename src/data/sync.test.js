import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chronologyEntries, cvFiles, cvLanguages, cvShortCode, lastFourProjects, projectCards, projectsDelivered, resultsLedger } from './cvData.js';
import { introVideo } from './introVideo.js';
import { knowledgeBase } from '../chat/knowledge.js';
import { askAgent } from '../chat/agent.js';

// The LinkedIn profile is the source of truth for roles, dates and headline numbers.
// scripts/cv/content/<lang>.json mirrors it for the CVs (built by scripts/cv/build_cvs.py); these checks keep
// the site timeline, the CV downloads, the chat, llms.txt and the page metadata in sync with those files.

const HEADLINE = 'Applied AI Engineer & Agentic TPM';

// Terms interviewers search for. Each one needs evidence the chat can retrieve and a line in llms.txt.
const SEARCH_TERMS = [
  '#askToTPM',
  'Agentic TPM',
  'TPM',
  'Applied AI Engineer',
  'Payments Data',
  'Engineer & Founder',
  'DataSocIAl',
  'AI Engineering',
  'Databricks',
  'AWS',
  'Kubernetes',
  'Terraform',
  'PSM III',
  'Hands-on',
];

const llms = fs.readFileSync('public/llms.txt', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const manifest = JSON.parse(fs.readFileSync('scripts/cv/manifest.json', 'utf8'));

// One content file per CV language; "@amdocs"-style entries point to roles shared by every CV of the language.
const cvContent = Object.fromEntries(cvLanguages.map(({ lang }) => {
  const data = JSON.parse(fs.readFileSync(`scripts/cv/content/${lang}.json`, 'utf8'));
  const cvs = data.cvs.map((cv) => ({ ...cv, experience: cv.experience.map((job) => (typeof job === 'string' ? data.roles[job.slice(1)] : job)) }));
  return [lang, { ...data, cvs }];
}));
const agenticCv = (lang) => cvContent[lang].cvs.find((cv) => cv.profile === 'agentic-tpm');

const normalizeDates = (text) => text.replace(/\s+[-–]\s+/g, ' – ').toLowerCase();

test('every LinkedIn role in the English CV appears on the site timeline with the same title and dates', () => {
  const roles = agenticCv('en').experience;
  assert.ok(roles.length >= 7, `found only ${roles.length} roles in scripts/cv/content/en.json`);
  for (const role of roles) {
    const entry = chronologyEntries.find((item) => item.title === role.title);
    assert.ok(entry, `site timeline is missing the role "${role.title}"`);
    assert.equal(normalizeDates(entry.year), normalizeDates(role.dates), role.title);
  }
});

test('the CV in every language lists the same roles, titles and numbers as the English CV', () => {
  const english = agenticCv('en');
  const numbers = (cv) => [cv.summary, ...cv.experience.flatMap((job) => job.bullets)].join(' ').match(/\d+%/g).sort();
  for (const { lang } of cvLanguages) {
    const cv = agenticCv(lang);
    assert.ok(cv, `${lang}: no Applied AI Engineer & Agentic TPM CV`);
    assert.ok(cv.headline.startsWith(HEADLINE), `${lang}: headline "${cv.headline}"`);
    assert.deepEqual(cv.experience.map((job) => job.title), english.experience.map((job) => job.title), `${lang}: job titles`);
    assert.deepEqual(numbers(cv), numbers(english), `${lang}: percentages in the summary and bullets`);
    assert.ok(cv.summary.includes('Engineer & Founder') && cv.summary.includes('DataSocIAl'), `${lang}: summary names DataSocIAl`);
  }
});

test('every CV on the site is built from a content file, is in public/ and is fresh in the manifest', () => {
  const built = Object.values(cvContent).flatMap((data) => data.cvs.map((cv) => `${data.lang}/${cv.profile}/${cv.file}`)).sort();
  const listed = cvFiles.map((cv) => `${cv.lang}/${cv.id}/${cv.fileName}`).sort();
  assert.deepEqual(listed, built, 'cvFiles in cvData.js and the content files list the same CVs');
  for (const cv of cvFiles) {
    assert.ok(fs.existsSync(`public/${cv.fileName}`), `${cv.fileName} is missing from public/`);
    assert.ok(manifest[cv.fileName]?.sha256, `${cv.fileName} has no entry in scripts/cv/manifest.json`);
  }
  // Old classic CV links still download the current CV of their language.
  for (const data of Object.values(cvContent)) {
    for (const cv of data.cvs) {
      for (const legacy of cv.legacy) {
        assert.deepEqual(fs.readFileSync(`public/${legacy}`), fs.readFileSync(`public/${cv.file}`), legacy);
      }
    }
  }
});

test('the headline is the same on the page, in llms.txt and on the CV', () => {
  assert.ok(html.includes(`<title>Wesley Silva | ${HEADLINE}</title>`), 'index.html <title>');
  assert.ok(html.includes(`"jobTitle": "${HEADLINE}"`), 'index.html JSON-LD jobTitle');
  assert.ok(llms.split('\n')[0].includes(HEADLINE), 'llms.txt first line');
  assert.ok(agenticCv('en').headline.startsWith(HEADLINE), 'CV headline');
});

test('llms.txt links the CV in every language', () => {
  for (const cv of cvFiles) {
    assert.ok(llms.includes(cv.fileName), `llms.txt has no link to ${cv.fileName}`);
  }
});

test('the payments data project leads the portfolio and cards are numbered in order', () => {
  assert.equal(projectCards[0].id, 'applied-ai-journey-payments');
  // The 10 projects ready to present come first, the last four leading.
  assert.equal(projectCards.filter((project) => project.featured).length, 10);
  assert.ok(projectCards.slice(0, 10).every((project) => project.featured));
  assert.deepEqual(lastFourProjects.map((row) => row.id), projectCards.slice(0, 4).map((project) => project.id));
  projectCards.forEach((project, index) => {
    assert.equal(project.number, String(index + 1).padStart(2, '0'), project.id);
  });
});

test('#askToTPM talks about Wesley in the third person, also on the hands-on lines', () => {
  const handsOnChunk = knowledgeBase.find((chunk) => chunk.id === 'profile-hands-on');
  handsOnChunk.bullets.forEach((line) => assert.doesNotMatch(line, /\b(I|my|myself)\b/, line));
});

test('every interviewer search term has evidence in llms.txt and in the chat knowledge base', () => {
  const knowledge = JSON.stringify(knowledgeBase);
  for (const term of SEARCH_TERMS) {
    assert.ok(llms.includes(term), `llms.txt has no "${term}"`);
    assert.ok(knowledge.includes(term), `chat knowledge has no "${term}"`);
  }
});

test('the chat answers the headline questions from the matching evidence', async () => {
  const cases = [
    ['Is he an Applied AI Engineer?', ['project-applied-ai-journey-payments', 'profile-current-role']],
    ['What has he done with payments data?', ['project-applied-ai-journey-payments', 'profile-current-role']],
    ['Is he a founder?', ['brand-datasocial', 'project-datasocial-onganizator']],
    ['What does he do currently?', ['profile-current-role']],
    ['How hands-on is he with the technologies he lists?', ['profile-hands-on', 'story-technical-depth']],
    ['What were his last four projects?', ['profile-projects']],
    ['Quais foram os últimos quatro projetos dele?', ['profile-projects']],
    ['Does he know Terraform and Kubernetes?', ['project-cloud-migration', 'profile-hands-on', 'skills-cloud-infrastructure']],
  ];
  for (const [question, expected] of cases) {
    const answer = await askAgent(question, { latency: 0 });
    const top = answer.sources.slice(0, 2).map((source) => source.id);
    assert.ok(top.some((id) => expected.includes(id)), `${question} → ${top.join(', ')}`);
  }
});

// The 1-minute intro: scripts/intro/script.<lang>.txt holds what Wesley says, one caption per line.
const introScript = (lang) => fs.readFileSync(`scripts/intro/script.${lang}.txt`, 'utf8').split('\n').map((line) => line.trim()).filter(Boolean);
const introRecorded = Object.values(introVideo.videos).some((video) => video?.src);
const introStandIn = Object.values(introVideo.videos).filter((video) => video?.loom);

test('the intro says the same in English and Portuguese, with numbers that are still on the site', () => {
  const en = introScript('en');
  const pt = introScript('pt');
  // The Portuguese captions of the English video reuse its timing, line by line.
  assert.equal(pt.length, en.length, 'one Portuguese line per English line');
  const numbers = (lines) => lines.join(' ').match(/\d+/g).join(' ');
  assert.equal(numbers(pt), numbers(en), 'the same numbers, in the same order');
  for (const lines of [en, pt]) {
    const text = lines.join(' ');
    for (const term of ['#askToTPM', 'Applied AI Engineer', 'Agentic TPM', 'DataSocIAl']) assert.ok(text.includes(term), `the intro does not say "${term}"`);
    for (const line of lines) assert.ok(line.length <= 84, `longer than two caption lines: "${line}"`);
  }
  // A re-recording is expensive: if a figure leaves the results ledger, this fails before the video goes stale.
  const ledger = resultsLedger.map((row) => `${row.what} ${row.result}`).join(' ');
  for (const fact of ['−20%', 'R$500M+', '100% transactional accuracy', '5 squads, 35+ people']) {
    assert.ok(ledger.includes(fact), `the intro quotes "${fact}", which is no longer in the results ledger`);
  }
  assert.equal(projectsDelivered, '20+', 'the intro says "more than 20 projects"');
});

test('every intro video in src/data/introVideo.js is in public/, with a poster and captions in English and Portuguese', { skip: !introRecorded && 'no recorded intro video yet' }, () => {
  for (const [lang, video] of Object.entries(introVideo.videos).filter(([, entry]) => entry?.src)) {
    for (const file of [video.src, video.poster, ...Object.values(video.captions ?? {})]) {
      assert.ok(file && fs.existsSync(`public/${file}`), `${lang}: public/${file} is missing`);
    }
    assert.ok(fs.statSync(`public/${video.src}`).size < 12 * 1024 * 1024, `${lang}: the video is over 12 MB; rebuild it with scripts/intro/build_intro.py`);
    assert.deepEqual(Object.keys(video.captions ?? {}).sort(), ['en', 'pt'], `${lang}: captions`);
    for (const file of Object.values(video.captions)) {
      const vtt = fs.readFileSync(`public/${file}`, 'utf8');
      assert.ok(vtt.startsWith('WEBVTT') && vtt.includes('-->'), `${file} is not a WebVTT file with cues`);
    }
  }
});

test('once the recorded intro is on, llms.txt points to it instead of the old Loom video', { skip: !introRecorded && 'no recorded intro video yet' }, () => {
  assert.ok(llms.includes('?intro=1'), 'llms.txt has no link to the intro');
  assert.ok(!llms.includes('loom.com'), 'llms.txt still links the old Loom video');
});

test('a Loom stand-in for the intro has a Loom video id', { skip: !introStandIn.length && 'no stand-in' }, () => {
  for (const video of introStandIn) assert.match(video.loom, /^[0-9a-f]{32}$/, 'the Loom id is the 32 characters after /share/');
});

test('every CV has a short link that opens it on a phone, and the QR code the chat shows', () => {
  for (const cv of cvFiles) {
    const folder = `public/cv/${cvShortCode(cv)}`;
    assert.ok(fs.existsSync(`${folder}/qr.svg`), `${folder}/qr.svg is missing: run python scripts/cv/build_cvs.py`);
    const page = fs.readFileSync(`${folder}/index.html`, 'utf8');
    assert.ok(page.includes(`location.replace('../../${cv.fileName}')`), `${folder}/ does not open ${cv.fileName}`);
    assert.ok(page.includes(`url=../../${cv.fileName}`), `${folder}/ has no fallback without JavaScript`);
    assert.ok(page.includes("'cv_download_click'") && page.includes(`cv_file: '${cv.fileName}'`), `${folder}/ does not count the download`);
  }
});

test('the CVs are called Harvard Resume on the site and in the chat', () => {
  for (const cv of cvFiles) {
    assert.match(cv.label, /^Harvard Resume\b/, cv.fileName);
    assert.match(cv.labelPt, /^CV Harvard\b/, cv.fileName);
  }
});
