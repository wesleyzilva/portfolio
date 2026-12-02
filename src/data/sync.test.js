import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chronologyEntries, projectCards } from './cvData.js';
import { knowledgeBase } from '../chat/knowledge.js';
import { askAgent } from '../chat/agent.js';

// The LinkedIn profile is the source of truth for roles, dates and headline numbers.
// scripts/cv/generate_ats_cvs.py mirrors it for the ATS CVs; these checks keep the site
// timeline, the chat, llms.txt and the page metadata in sync with that file.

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
];

const ats = fs.readFileSync('scripts/cv/generate_ats_cvs.py', 'utf8');
const llms = fs.readFileSync('public/llms.txt', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

const normalizeDates = (text) => text.replace(/\s+[-–]\s+/g, ' – ').toLowerCase();

const atsRoles = [...ats.matchAll(/"title": "([^"]+)",\s*"company": "([^"]+)",\s*"place": "([^"]+)",\s*"dates": "([^"]+)"/g)]
  .map(([, title, company, place, dates]) => ({ title, company, place, dates }));

test('every LinkedIn role in the ATS CVs appears on the site timeline with the same title and dates', () => {
  assert.ok(atsRoles.length >= 7, `found only ${atsRoles.length} roles in the ATS generator`);
  for (const role of atsRoles) {
    const entry = chronologyEntries.find((item) => item.title === role.title);
    assert.ok(entry, `site timeline is missing the role "${role.title}"`);
    assert.equal(normalizeDates(entry.year), normalizeDates(role.dates), role.title);
  }
});

test('the headline is the same on the page, in llms.txt and on the ATS CV', () => {
  assert.ok(html.includes(`<title>Wesley Silva | ${HEADLINE}</title>`), 'index.html <title>');
  assert.ok(html.includes(`"jobTitle": "${HEADLINE}"`), 'index.html JSON-LD jobTitle');
  assert.ok(llms.split('\n')[0].includes(HEADLINE), 'llms.txt first line');
  assert.ok(ats.includes(`"headline": "${HEADLINE}`), 'ATS CV headline');
});

test('the payments data project leads the portfolio and cards are numbered in order', () => {
  assert.equal(projectCards[0].id, 'applied-ai-journey-payments');
  projectCards.forEach((project, index) => {
    assert.equal(project.number, String(index + 1).padStart(2, '0'), project.id);
  });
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
  ];
  for (const [question, expected] of cases) {
    const answer = await askAgent(question, { latency: 0 });
    const top = answer.sources.slice(0, 2).map((source) => source.id);
    assert.ok(top.some((id) => expected.includes(id)), `${question} → ${top.join(', ')}`);
  }
});
