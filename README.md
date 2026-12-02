# Wesley Silva | Portfolio

A Vite + React portfolio for Wesley Silva, **Applied AI Engineer & Agentic TPM**, built as a mobile-first, recruiter-friendly showcase. The first screen says who he is, the current role and three results, with the CV and email one click away; right below it, an agent answers from the CV with sources and checks a job description requirement by requirement.

## What this project is

This repository contains the live portfolio site published at:

https://wesleyzilva.github.io/portfolio/

The site is one page, English first, with these sections:

- **First screen**: the title, the current role (Applied AI Engineer | Payments Data at Serasa Experian), 20+ projects and the last four (cloud migration, data migration, security and, now, payments-journey data with AI agents and skills built inside the lakehouse), each linked to its project, then Download CV, "Check my fit with #askToTPM", Email and LinkedIn.
- **#askToTPM**, the agent named after the hashtag on Wesley's LinkedIn posts. It opens with an invitation to the recruiter ("Paste your job description. See how I fit."), a one-click sample job and a sample report: one line with evidence, one with adjacent experience and one to discuss, marked by the same engine a pasted job goes through, with a highlighter that runs once the report is on screen. The full report shows a coverage bar, the proof for each requirement, what is not in the CV, the CV that fits the role and a summary to copy for the hiring team. It also answers questions, shows each step (plan, retrieve, verify, answer) once you ask, highlights the words the CV confirmed and links every claim to its source. An EN/PT switch answers in Portuguese; a question written in Portuguese is answered in Portuguese too. The pasted job description never leaves the browser and is masked in session replays.
- **The #askToTPM pill**: the same ink button with a highlighter dot opens the agent from the first screen ("Check my fit with #askToTPM"), from roles and projects, and from the corner.
- **#askToTPM button**: after you scroll past the agent, a button in the corner ("#askToTPM Check my fit") opens the same conversation in a side panel (a bottom sheet on phones). It never opens by itself. The "Ask #askToTPM about this" buttons on roles and projects open the panel without moving the page; Esc, the Close button or a click outside closes it and returns focus to where you were.
- **Results**: the LinkedIn headline numbers as a ledger, each line linked to the work behind it.
- **Two roles**: Applied AI Engineer and Agentic TPM, every line linked to its proof.
- **Hands-on, with proof**: each technology on the page with what Wesley did himself and where to check it: a project, the career entry or the code (`handsOn` in `src/data/cvData.js`).
- **Work**: the 10 projects he keeps ready to present (out of 20+), the last four first, then 5 more projects, with filters (Applied AI, program delivery, data platforms, engineering, founder). The cards marked `featured` in `src/data/cvData.js` are the 10.
- **Career**, **Founder of DataSocIAl**, **Education and credentials** and **Contact** with the ATS CVs and the classic CV in 7 languages.

Old links keep working: `#portfolio`, `#about`, `#last-two-years` and `#skills` land on Work, Career, Results and Credentials.

## Source of truth and sync

The LinkedIn profile ([linkedin.com/in/wesleyzilva](https://www.linkedin.com/in/wesleyzilva/)) is the source of truth for roles, dates and headline numbers. Everything else follows it:

1. `scripts/cv/generate_ats_cvs.py` mirrors the LinkedIn roles, dates and highlights for the ATS CVs.
2. `src/data/cvData.js` holds the same roles for the site timeline, the project cards and the chat.
3. `public/llms.txt` and the metadata in `index.html` repeat the headline and the key facts for search engines and AI assistants.
4. The GitHub profile overview ([github.com/wesleyzilva](https://github.com/wesleyzilva)) links every claim back to this site.

`src/data/sync.test.js` runs with `npm test` and fails when a LinkedIn role or date in the ATS generator is missing from the site timeline, when the headline differs between the page, `llms.txt` and the ATS CV, when the payments data project is not the first card, when the 10 featured projects and the last four are not the first cards, or when an interviewer search term (#askToTPM, Agentic TPM, TPM, Applied AI Engineer, Payments Data, Engineer & Founder, DataSocIAl, AI Engineering, Databricks, AWS, Kubernetes, Terraform, PSM III, Hands-on) has no evidence in the chat or in `llms.txt`.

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
- CV Português: public/CV_PT_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV English: public/CV_EN_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV Español: public/CV_ES_WesleySilva_GlobalAgileDeliveryManager.pdf
- CV Français: public/CV_FR_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV العربية: public/CV_ARABIC_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV हिंदी: public/CV_HINDI_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV 中文: public/CV_CH_ WesleySilva_GlobalAgileDeliveryManager.pdf

## Deployment notes

- The site is configured for GitHub Pages through the Vite base path.
- The production bundle is built from the dist folder and published to the Pages branch.

## ATS-friendly CVs (PDF)

Two English CVs designed to import cleanly into any ATS or job platform, built from Wesley's current LinkedIn profile:

- `public/CV_ATS_AgenticTPM_WesleySilva.pdf` (Applied AI Engineer & Agentic TPM)
- `public/CV_ATS_ITCoordinator_WesleySilva.pdf` (IT Coordinator)

They are generated from `scripts/cv/generate_ats_cvs.py`: single column, no tables or images, standard Helvetica font, standard section names, real bullets and plain `Mon YYYY - Mon YYYY` dates, 2 pages. To update the CV, edit the data in the script and regenerate:

```bash
pip install -r scripts/cv/requirements.txt
python scripts/cv/generate_ats_cvs.py --check   # --check validates the text layer an ATS would parse
```

The GitHub Pages workflow regenerates (and validates) both PDFs on every deploy, so the published CVs always match the script. The chat offers them when a recruiter asks for a CV or resume, and they are listed first in the Contact section's CV downloads.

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
