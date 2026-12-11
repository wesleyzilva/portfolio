# Wesley Silva | Portfolio

A Vite + React portfolio for Wesley Silva, **Applied AI Engineer & Agentic TPM**, built as a mobile-first, recruiter-friendly showcase. The first screen says who he is, the current role and three results, with the CV and email one click away; right below it, an agent answers from the CV with sources and checks a job description requirement by requirement.

## What this project is

This repository contains the live portfolio site published at:

https://wesleyzilva.github.io/portfolio/

The site is one page, English first, with these sections:

- **First screen**: the title, the current role (Applied AI Engineer | Payments Data at Serasa Experian), 20+ projects and the last four (cloud migration, data migration, security and, now, payments-journey data with AI agents and skills built inside the lakehouse), each linked to its project, then Download CV, "Check my fit with #askToTPM", Email and LinkedIn.
- **#askToTPM**, the agent named after the hashtag on Wesley's LinkedIn posts. It opens with an invitation to the recruiter ("Paste your job description. See how I fit."), a one-click sample job and a sample report: one line with evidence, one with adjacent experience and one to discuss, marked by the same engine a pasted job goes through, with a highlighter that runs once the report is on screen. The full report shows a coverage bar, the proof for each requirement, what is not in the CV, the CV that fits the role and a summary to copy for the hiring team. It also answers questions, shows each step (plan, retrieve, verify, answer) once you ask, highlights the words the CV confirmed and links every claim to its source. An EN/PT switch answers in Portuguese; a question written in Portuguese is answered in Portuguese too. The pasted job description never leaves the browser and is masked in session replays.
- **The #askToTPM pill**: the same ink button with a highlighter dot opens the agent from the first screen ("Check my fit with #askToTPM"), from roles and projects, and from the corner.
- **Intro video:** at the start of every visit, a video of Wesley opens in a dialog, muted at first, with "Watch with sound", "Ask #askToTPM" and the references (LinkedIn, GitHub, the CV, results and projects, email). When the recorded video ends, the #askToTPM panel opens, ready for a question. Links to a section (#askToTPM, #work) skip it, `?intro=1` opens it from a link, and "Watch my video intro" opens it again. Until the 1-minute video is recorded, the earlier Loom intro plays. How to record it, build the files and turn it on: [`scripts/intro/README.md`](scripts/intro/README.md).
- **#askToTPM button**: after you scroll past the agent, a button in the corner ("#askToTPM Check my fit") opens the same conversation in a side panel (a bottom sheet on phones). It opens by itself only when the intro video ends. The "Ask #askToTPM about this" buttons on roles and projects open the panel without moving the page; Esc, the Close button or a click outside closes it and returns focus to where you were.
- **Results**: the LinkedIn headline numbers as a ledger, each line linked to the work behind it.
- **Two roles**: Applied AI Engineer and Agentic TPM, every line linked to its proof.
- **Hands-on, with proof**: each technology on the page with what Wesley did himself and where to check it: a project, the career entry or the code (`handsOn` in `src/data/cvData.js`).
- **Work**: the 10 projects he keeps ready to present (out of 20+), the last four first, then 5 more projects, with filters (Applied AI, program delivery, data platforms, engineering, founder). The cards marked `featured` in `src/data/cvData.js` are the 10.
- **Career**, **Founder of DataSocIAl**, **Education and credentials** and **Contact** with the CV downloads: English and Portuguese with both profiles, then Spanish, French, Chinese, Arabic and Hindi.

Old links keep working: `#portfolio`, `#about`, `#last-two-years` and `#skills` land on Work, Career, Results and Credentials.

## Source of truth and sync

The LinkedIn profile ([linkedin.com/in/wesleyzilva](https://www.linkedin.com/in/wesleyzilva/)) is the source of truth for roles, dates and headline numbers. Everything else follows it:

1. `scripts/cv/content/<lang>.json` mirrors the LinkedIn roles, dates and highlights for the CVs, one file per language.
2. `src/data/cvData.js` holds the same roles for the site timeline, the project cards and the chat.
3. `public/llms.txt` and the metadata in `index.html` repeat the headline and the key facts for search engines and AI assistants.
4. The GitHub profile overview ([github.com/wesleyzilva](https://github.com/wesleyzilva)) links every claim back to this site.

`src/data/sync.test.js` runs with `npm test` and fails when a LinkedIn role or date in the English CV is missing from the site timeline, when a CV in another language has different job titles or numbers, when a CV listed on the site is missing from `public/`, the manifest or `llms.txt`, when the headline differs between the page, `llms.txt` and the CV, when the payments data project is not the first card, when the 10 featured projects and the last four are not the first cards, or when an interviewer search term (#askToTPM, Agentic TPM, TPM, Applied AI Engineer, Payments Data, Engineer & Founder, DataSocIAl, AI Engineering, Databricks, AWS, Kubernetes, Terraform, PSM III, Hands-on) has no evidence in the chat or in `llms.txt`.

When LinkedIn changes, update the ATS generator first, then `cvData.js`, then `llms.txt` and `index.html`, and run `npm test`.

## Tech stack

- React 18 and Vite 5
- Plain CSS with light and dark themes (`src/styles.css`)
- Self-hosted fonts: Bricolage Grotesque (display) and Source Sans 3 (text), via Fontsource
- GitHub Pages deployment workflow

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Assets

- Profile photo: public/assets/profile.png
- CVs: see [CVs (PDF)](#cvs-pdf-harvard-resume-ats-friendly) below.

## Deployment notes

- The site is configured for GitHub Pages through the Vite base path.
- The production bundle is built from the dist folder and published to the Pages branch.

## CVs (PDF): Harvard Resume, ATS-friendly

Harvard Resume is the one format for every CV: the site, #askToTPM, llms.txt and the GitHub overview all point to these files. Every CV is built by `scripts/cv/build_cvs.py` from one content file per language in `scripts/cv/content/`, so all of them carry the same headline, roles, dates and numbers as LinkedIn and this site.

| Language | Applied AI Engineer & Agentic TPM | IT Coordinator |
|---|---|---|
| English | `WesleySilva_TPM_AIengineer_EN.pdf` | `WesleySilva_ITCoordinator_EN.pdf` |
| Português | `WesleySilva_TPM_AIengineer_PT.pdf` | `WesleySilva_ITCoordinator_PT.pdf` |
| Español | `WesleySilva_TPM_AIengineer_ES.pdf` | |
| Français | `WesleySilva_TPM_AIengineer_FR.pdf` | |
| 中文 | `WesleySilva_TPM_AIengineer_ZH.pdf` | |
| العربية | `WesleySilva_TPM_AIengineer_AR.pdf` | |
| हिंदी | `WesleySilva_TPM_AIengineer_HI.pdf` | |

The layout follows the Harvard resume format, and every bullet follows the XYZ formula (accomplished X, as measured by Y, by doing Z):

- name and contact centered on top, then Summary, Professional Experience, Projects, Education and Skills, in reverse chronological order;
- each job: the company in capitals with the location on the right, the title in italics with the dates on the right;
- bullets start with a verb and carry no pronouns.

It stays ATS-friendly on purpose:

- one column, no tables, text boxes, images or icons;
- one graphic only: a QR code to the portfolio in the top corner of page 1, drawn as vector squares outside the text, so an ATS reads the same text with or without it;
- standard section names, a standard font and a real text layer;
- plain dates and URLs written out;
- 2 pages, with the PDF metadata filled in.

English, Portuguese, Spanish and French are drawn with ReportLab in Times. Chinese, Arabic (right to left) and Hindi are printed by Chromium, which shapes those scripts, with the Noto fonts from `node_modules/@fontsource`. The QR code and the written portfolio link carry `utm_source=cv-<lang>` (`cv-en-itc` and `cv-pt-itc` for the IT Coordinator CVs; the written link adds `utm_medium=link`), so GA4 shows which CV brought each visit. Each CV also has a short link, `/cv/<code>/` (`en`, `pt`, `es`, `fr`, `zh`, `ar`, `hi`, `en-itc`, `pt-itc`), that opens the PDF on a phone and counts the download in GA4 (`cv_download_click`, section `chat_qr` or `short_link`). When someone asks #askToTPM for the CV on a computer, the answer shows the QR code of that link (`public/cv/<code>/qr.svg`), so the recruiter can take the CV to their phone; on phones and tablets the code is hidden. The build writes both. The earlier file names (`CV_ATS_AgenticTPM_WesleySilva.pdf`, `CV_AgenticTPM_WesleySilva_ES.pdf`, the classic `CV_EN_ WesleySilva_GlobalAgileDeliveryManager.pdf` and the others) still work: each one gets a copy of the current CV in its language.

To update a CV, edit its content file and rebuild:

```bash
pip install -r scripts/cv/requirements.txt
pip install playwright && python -m playwright install chromium   # only for zh, ar and hi
python scripts/cv/build_cvs.py             # every CV into public/
python scripts/cv/build_cvs.py --lang pt   # one language
python scripts/cv/build_cvs.py --check     # what CI runs
```

Rebuilds are byte-identical while the content is unchanged (the creation time and a hash of the content live in `scripts/cv/manifest.json`), so git only shows the PDFs whose CV changed. The GitHub Pages workflow rebuilds the English, Portuguese, Spanish and French CVs on every deploy and fails when a Chinese, Arabic or Hindi CV is older than its content.

Where a recruiter finds them:

- the header and hero buttons download the English CV, or the Portuguese one when #askToTPM is set to Portuguese, with the other language one link away;
- #askToTPM answers a CV request in the language asked: "CV in Spanish", "currículo", "简历", "السيرة الذاتية" or "बायोडाटा" each get that CV, with the others under "Also in";
- a job description checked with #askToTPM gets the CV in the language of the post;
- the Contact section lists all of them, and `public/llms.txt` links each one.

## #askToTPM, the agent

#askToTPM sits right below the first screen (direct link: `https://wesleyzilva.github.io/portfolio/#askToTPM`) and in the corner panel: a recruiter asks a question such as "Does he know AWS projects?" or pastes a job description. It runs 100% in the browser, so it works on GitHub Pages with no backend. Retrieval is deterministic, with an optional on-device LLM (WebGPU) to phrase answers:

- `src/data/cvData.js` is the single source of CV content, shared by the page and the chat.
- `src/chat/knowledge.js` turns that content into retrievable chunks (projects, skills, career, availability, contact, impact highlights, the LatAm.AIgile brand and Wesley's personal curiosities). Chunks of type `interest` are presented as interests, never as CV skills: no match badge and no "Yes" opening.
- `src/chat/agent.js` retrieves the best chunks (TF-IDF style scoring with field weights, aliases like `QAWS` = QA + AWS, and synonyms) and composes an answer with source links. The tone is always positive but never invents experience: every answer shows a match percentage (terms found in the CV count fully, adjacent experience counts half), terms without evidence are covered with the closest real experience or a direct invitation to talk to Wesley, and unrecognized input gets a snapshot, suggested questions and the contact line.
- Every answer ends with "You might also ask" chips: up to two follow-ups from the topic just answered (curated per chunk in `src/chat/knowledge.js`) plus generic ones, skipping questions already asked in the conversation. A test checks that every suggested follow-up is answerable from the CV.
- Recruiter essentials covered by the chat: education (Electrical Engineering, then Software Engineering), EdTech / teaching programming / gamification (backed by XBot, the publication and the gamified agile framework), scheduling an interview, salary and start date (always routed to a direct conversation, no invented numbers or booking links), and a summary of his agentic work and related projects.
- TPM interview coverage (`src/chat/tpmChunks.js`): career milestones, how he plans and tracks milestones, stakeholder management, risks and dependencies, delivery metrics, prioritization, team and vendor leadership, TPM role fit, a STAR-style story and agentic guardrails. Every bullet reuses facts already in the CV or project cards; add new facts there first, never invent them here.
- Behavioral stories (`src/chat/storyChunks.js`) follow Amazon-style Leadership Principles (Deliver Results, Dive Deep, Invent and Simplify, Highest Standards, Bias for Action, Think Big). Only result-backed stories are public; interview feedback, interviewer names and weak answers stay out, and a test enforces it.
- `src/chat/jobMatch.js` checks a job description requirement by requirement: each line is scored against the whole CV (found counts fully, adjacent counts half, personal interests never count), marked "Evidence in CV", "Adjacent experience" or "To discuss", and the report recommends the right ATS CV and builds a summary to copy or email. Tests cover the honesty rules (technology that is not in the CV is never evidence).
- `src/chat/jobMatch.js` checks a job description line by line. A named technology the CV does not have (Rust, Flink, GraphQL) keeps a line out of "evidence" however many generic words match: adjacent at most when another named technology of the line is in the CV (Kafka, not Flink), to discuss otherwise, and the generic words are then neither highlighted nor cited. `SAMPLE_JOB` is the sample job, kept with two honest gaps.
- `src/components/AgentConsole.jsx` is the UI: missions, the step trace, answers with highlighted evidence and the job match report. `useAgentSession` keeps one conversation for the agent on the page and the panel; `AgentPanel` is the dialog (focus trap, Esc, focus returned on close). `src/lib/highlight.jsx` draws the highlights.

To plug in a real RAG/LLM later, replace the body of `askAgent` in `src/chat/agent.js`. It only has to return `{ text, bullets, sources, confidence, trace }`.

```bash
npm test   # retrieval, job match and sync tests, also run by the Pages workflow before the build
```
