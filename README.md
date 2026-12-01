# Wesley Silva | Portfolio

A Vite + React portfolio for Wesley Silva, **TPM & Applied AI Engineer | Payments Data**, built as a mobile-first, recruiter-friendly showcase for applied AI on payments data, technical program delivery, product ownership and nearshore collaboration.

## What this project is

This repository contains the live portfolio site published at:

https://wesleyzilva.github.io/portfolio/

The experience is a single-page presentation built around:

- a compact header with fast-impact highlights
- four step-based panels for About, Portfolio, Skills and Contact
- project case studies with contextual detail
- multilingual CV download options
- GitHub Pages deployment
- the `#askToTPM_agentic` chat popup, which answers recruiter questions about the CV

## Source of truth and sync

The LinkedIn profile ([linkedin.com/in/wesleyzilva](https://www.linkedin.com/in/wesleyzilva/)) is the source of truth for roles, dates and headline numbers. Everything else follows it:

1. `scripts/cv/generate_ats_cvs.py` mirrors the LinkedIn roles, dates and highlights for the ATS CVs.
2. `src/data/cvData.js` holds the same roles for the site timeline, the project cards and the chat.
3. `public/llms.txt` and the metadata in `index.html` repeat the headline and the key facts for search engines and AI assistants.
4. The GitHub profile overview ([github.com/wesleyzilva](https://github.com/wesleyzilva)) links every claim back to this site.

`src/data/sync.test.js` runs with `npm test` and fails when a LinkedIn role or date in the ATS generator is missing from the site timeline, when the headline differs between the page, `llms.txt` and the ATS CV, when the payments data project is not the first card, or when an interviewer search term (TPM, Applied AI Engineer, Payments Data, Engineer & Founder, DataSocIAl, AI Engineering, Databricks, PSM III) has no evidence in the chat or in `llms.txt`.

When LinkedIn changes, update the ATS generator first, then `cvData.js`, then `llms.txt` and `index.html`, and run `npm test`.

## Tech stack

- React 18
- Vite 5
- CSS custom theming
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

- Profile photo: public/assets/profile.jpg
- CV Português: public/CV_PT_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV English: public/CV_EN_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV Français: public/CV_FR_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV العربية: public/CV_ARABIC_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV हिंदी: public/CV_HINDI_ WesleySilva_GlobalAgileDeliveryManager.pdf
- CV 中文: public/CV_CH_ WesleySilva_GlobalAgileDeliveryManager.pdf

## Deployment notes

- The site is configured for GitHub Pages through the Vite base path.
- The production bundle is built from the dist folder and published to the Pages branch.

## ATS-friendly CVs (PDF)

Two English CVs designed to import cleanly into any ATS or job platform, built from Wesley's current LinkedIn profile:

- `public/CV_ATS_AgenticTPM_WesleySilva.pdf` (TPM & Applied AI Engineer | Payments Data)
- `public/CV_ATS_ITCoordinator_WesleySilva.pdf` (IT Coordinator)

They are generated from `scripts/cv/generate_ats_cvs.py`: single column, no tables or images, standard Helvetica font, standard section names, real bullets and plain `Mon YYYY - Mon YYYY` dates, 2 pages. To update the CV, edit the data in the script and regenerate:

```bash
pip install -r scripts/cv/requirements.txt
python scripts/cv/generate_ats_cvs.py --check   # --check validates the text layer an ATS would parse
```

The GitHub Pages workflow regenerates (and validates) both PDFs on every deploy, so the published CVs always match the script. The chat offers them when a recruiter asks for a CV or resume, and they are listed first in the Contact section's CV downloads.

## #askToTPM_agentic chat

A popup that opens on page load (and stays reachable from a floating launcher) where a recruiter can ask questions in English such as "Does he know AWS projects?".

It runs 100% in the browser, so it works on GitHub Pages with no backend. For now the RAG is simulated:

- `src/data/cvData.js` is the single source of CV content, shared by the page and the chat.
- `src/chat/knowledge.js` turns that content into retrievable chunks (projects, skills, career, availability, contact, impact highlights, the LatAm.AIgile brand and Wesley's personal curiosities). Chunks of type `interest` are presented as interests, never as CV skills: no match badge and no "Yes" opening.
- `src/chat/agent.js` retrieves the best chunks (TF-IDF style scoring with field weights, aliases like `QAWS` = QA + AWS, and synonyms) and composes an answer with source links. The tone is always positive but never invents experience: every answer shows a match percentage (terms found in the CV count fully, adjacent experience counts half), terms without evidence are covered with the closest real experience or a direct invitation to talk to Wesley, and unrecognized input gets a snapshot, suggested questions and the contact line.
- Every answer ends with "You might also ask" chips: up to two follow-ups from the topic just answered (curated per chunk in `src/chat/knowledge.js`) plus generic ones, skipping questions already asked in the conversation. A test checks that every suggested follow-up is answerable from the CV.
- Recruiter essentials covered by the chat: education (Electrical Engineering, then Software Engineering), EdTech / teaching programming / gamification (backed by XBot, the publication and the gamified agile framework), scheduling an interview, salary and start date (always routed to a direct conversation, no invented numbers or booking links), and a summary of his agentic work and related projects.
- TPM interview coverage (`src/chat/tpmChunks.js`): career milestones, how he plans and tracks milestones, stakeholder management, risks and dependencies, delivery metrics, prioritization, team and vendor leadership, TPM role fit, a STAR-style story and agentic guardrails. Every bullet reuses facts already in the CV or project cards; add new facts there first, never invent them here.
- Behavioral stories (`src/chat/storyChunks.js`) follow Amazon-style Leadership Principles (Deliver Results, Dive Deep, Invent and Simplify, Highest Standards, Bias for Action, Think Big). Only result-backed stories are public; interview feedback, interviewer names and weak answers stay out, and a test enforces it.
- `src/chat/ChatPopup.jsx` is the UI.

To plug in a real RAG/LLM later, replace the body of `askAgent` in `src/chat/agent.js`. It only has to return `{ text, bullets, sources, confidence }`.

```bash
npm test   # retrieval and sync tests, also run by the Pages workflow before the build
```
