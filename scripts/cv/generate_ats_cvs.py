"""Generate ATS-friendly English CVs (PDF) for Wesley Silva.

ATS rules followed on purpose:
- single column, no tables, text boxes, images, icons or graphics
- standard section names and a standard font (Helvetica, WinAnsi characters only)
- real text layer in reading order, real "•" bullets, plain "Mon YYYY - Mon YYYY" dates
- plain URLs written out as visible text
- 2 pages maximum, with document metadata filled in

Usage:
    pip install -r scripts/cv/requirements.txt
    python scripts/cv/generate_ats_cvs.py            # writes PDFs into public/
    python scripts/cv/generate_ats_cvs.py --check    # also validates the text layer
"""

import argparse
import re
import sys
from pathlib import Path

from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import black, HexColor
from reportlab.platypus import CondPageBreak, HRFlowable, Paragraph, SimpleDocTemplate, Spacer

OUTPUT_DIR = Path(__file__).resolve().parents[2] / "public"

CONTACT = {
    "name": "Wesley Gomes da Silva",
    "location": "Pato Branco, PR or São Carlos, SP, Brazil | Remote",
    "phone": "+55 16 99721-2966",
    "email": "wesley.zilva@gmail.com",
    "linkedin": "https://www.linkedin.com/in/wesleyzilva/",
    "github": "https://github.com/wesleyzilva",
    "portfolio": "https://wesleyzilva.github.io/portfolio",
}

EDUCATION = [
    {
        "school": "Centro Universitário Plínio Leite",
        "detail": "Postgraduate in AI Engineering (in progress)",
        "dates": "Oct 2026 - Expected 2027",
    },
    {
        "school": "Federal University of São Carlos",
        "detail": "Postgraduate in Software Engineering, Web, Java and Databases",
        "dates": "2018 - 2019",
    },
    {
        "school": "Centro Universitário Central Paulista (UNICEP)",
        "detail": "Bachelor's Degree in Electrical Engineering",
        "dates": "2005 - 2011",
    },
]

CERTIFICATIONS = [
    "Professional Scrum Master III (PSM III)",
    "Lean Six Sigma Yellow Belt",
    "Certified Angular Developer",
    "Certified JavaScript Developer",
    "Datadog - Tagging Best Practices",
    "Datadog - Dashboards",
]

HONORS = [
    "Knowledge transfer and modernization",
    "Recognition for agile work to support IT systems",
    "Agile Coach",
]

PUBLICATIONS = [
    "A block programming interface for educational mobile robots",
    "Retrofit of reclosers in electric power grids",
]

LANGUAGES = "English (Full Professional), Spanish (Elementary), Chinese (Elementary)"

XBOT = {
    "title": "Product Owner | EdTech Startup",
    "company": "XBot",
    "place": "São Carlos, SP",
    "dates": "Nov 2010 - Jul 2013",
    "bullets": [
        "Defined requirements and roadmaps for educational robotics and industrial safety simulators, and aligned go-to-market across 12 distributed sales teams in Brazil, generating R$4 million in sales over 3 years.",
    ],
}

BERNARDIN = {
    "title": "International Consultant (French Contractor) | Brazilian Tender",
    "company": "Bernardin Consultants",
    "place": "Cotia, SP",
    "dates": "Jan 2010 - Dec 2010",
    "bullets": [
        "Conducted B2B market prospecting, financial feasibility and competitive analysis for European corporations entering Latin America, as liaison to Brazilian entities in defense, precision industry and military aviation.",
    ],
}

AMDOCS = {
    "title": "Technical Support Specialist",
    "company": "Amdocs",
    "place": "São Carlos, SP",
    "dates": "Jul 2013 - Mar 2016",
    "bullets": [
        "Delivered global Tier 2/3 production support and database tuning for telecom BSS/OSS platforms, managing L2/L3 incidents with engineering hubs in India and the US (Remedy, Clarify CRM) and keeping strict SLA compliance through root cause analysis.",
        "Automated Unix Shell Script and PL/SQL routines to optimize Oracle DB batch processing, and tuned Tuxedo and WebLogic middleware for high availability.",
    ],
}

CVS = [
    {
        "file": "CV_ATS_AgenticTPM_WesleySilva.pdf",
        "title": "Wesley Gomes da Silva - Applied AI Engineer and Agentic TPM - CV",
        "keywords": "TPM, Technical Program Manager, Tech Project Manager, Applied AI Engineer, Payments Data, LLM, Recommendation Systems, Agentic AI, MCP, Databricks, Amplitude, Datadog, GitHub Copilot, DevSecOps, SAFe, PSM III, DataSocIAl",
        "headline": "Applied AI Engineer & Agentic TPM | Payments Data | AI & Data Products (Databricks, Cloud) | PSM III",
        "summary": (
            "Applied AI Engineer and Agentic TPM focused on payments data, with 14+ years managing global engineering squads and executing 20+ "
            "mission-critical initiatives across LATAM, US, UK, South Africa and India. Currently Applied AI Engineer for payments data "
            "at Serasa Experian (Flexpag): LLM-based recommendations, journey analytics with Databricks, Amplitude and Datadog, and GenAI "
            "workflows for high-volume B2B payment flows. Leads Agile delivery, PI Planning and cross-functional technical alignment across "
            "enterprise cloud migrations, Databricks/Spark lakehouses, DevSecOps governance, AI-driven SDLC acceleration and hub "
            "integrations. Engineer & Founder of DataSocIAl and Postgraduate in AI Engineering (expected 2027). Open to nearshore, "
            "offshore and international roles."
        ),
        "highlights": [
            "Reduced checkout transaction drop-offs by 20% and improved payment conversion across enterprise utility billing flows with data-driven discovery and an LLM-based recommendation system.",
            "Cut feature definition and PRD delivery cycle times by 35% by integrating GenAI workflows (Claude, ChatGPT, Cursor, GitHub Copilot) into discovery and refinement.",
            "Delivered 100% transactional accuracy for R$500M+ per month in payment flows through a Databricks/Spark lakehouse migration with MLOps under BACEN and FEBRABAN rules.",
            "Reduced security risk by 90% by eliminating 1,200+ vulnerabilities in 6 months across 100+ applications, and boosted SDLC delivery speed by up to 45% with GitHub Copilot and GenAI.",
        ],
        "competencies": [
            ("Applied AI and Payments Data", "LLM-based Recommendation Systems, Model Fine-Tuning, Payment Journey Analytics, Checkout Conversion, Agentic Workflows, MCP (Model Context Protocol), Generative AI, Claude, ChatGPT, Cursor, GitHub Copilot, TensorFlow.js, RAG, Amplitude, Datadog"),
            ("Program and Project Management", "Technical Program Management, Agile Delivery, PI Planning, SAFe, OKRs, Roadmaps, Fixed-Scope Delivery Governance, Vendor Management, Insourcing, Remote Team Management, Executive Alignment, Hub Integrations, SDLC"),
            ("Agile, Delivery and Operations", "Scrum (PSM III), SAFe, Kanban, DORA Metrics, Jira, Azure DevOps, Monday.com, Confluence, Notion, Figma, Lean Six Sigma Yellow Belt, ITIL, 24/7 L3 Incident Management, MTTR, ServiceNow"),
            ("Data and Engineering", "Databricks, Apache Spark, MLOps, Data Lakehouse, Java, Spring Boot, Angular, JavaScript, .NET, OutSystems (Low-Code), Salesforce, Shell Script, PL/SQL, Oracle"),
            ("Cloud, Security and Observability", "AWS (migration), Kubernetes, Terraform (IaC), Azure, GCP, Docker, CI/CD, DevSecOps, Veracode, Rapid7, Wiz, Checkmarx, PCI-DSS, LGPD, BACEN, FEBRABAN, Datadog, Dynatrace"),
        ],
        "experience": [
            {
                "title": "Applied AI Engineer | Payments Data",
                "company": "Serasa Experian (Flexpag)",
                "place": "Pato Branco, PR",
                "dates": "Aug 2026 - Present",
                "bullets": [
                    "Lead key engineering projects for a digital payments and billing fintech without a formal Product Owner, including a Hub integration with a White Label frontend and API integrations with clients.",
                    "Lead technical product discovery and backlog execution for high-volume B2B payment flows, using Databricks, Amplitude and Datadog to map user friction points and reduce drop-off rates.",
                    "Spearheaded the architecture and fine-tuning of an LLM-based recommendation system that anticipates the customer journey, increasing payment intent and engagement.",
                    "Integrated GenAI workflows (Claude, ChatGPT, Cursor, GitHub Copilot) into discovery and refinement loops, cutting feature definition and PRD delivery cycle times by 35%.",
                    "Streamlined payment recurrence with an essentialist usability framework, reducing checkout transaction drop-offs by 20% across enterprise utility billing flows.",
                ],
            },
            {
                "title": "IT Coordinator | Tech Project Manager",
                "company": "Serasa Experian (Flexpag)",
                "place": "Recife, PE",
                "dates": "Nov 2024 - Aug 2026",
                "bullets": [
                    "Structured and ran the AWS cloud migration workstream with Kubernetes and Terraform (infrastructure as code), one of three post-acquisition workstreams alongside cybersecurity and data.",
                    "Built and executed a DevSecOps guardrail framework across 100+ applications with Veracode, Rapid7 and Wiz within a cybersecurity remediation and AWS cloud migration program, reducing security risk by 90% by eliminating 1,200+ vulnerabilities in 6 months.",
                    "Orchestrated end-to-end modernization of legacy analytics to Databricks and Apache Spark with MLOps (data lakehouse), delivering 100% transactional accuracy for R$500M+ per month under BACEN and FEBRABAN regulation.",
                ],
            },
            {
                "title": "Agile Delivery Manager",
                "company": "Serasa Experian (Shared Services)",
                "place": "São Carlos, SP",
                "dates": "Apr 2021 - Nov 2024",
                "bullets": [
                    "Coordinated PI Planning and SAFe governance across 5 international squads (35+ members) in LATAM, US, UK and South Africa, synchronizing C-level OKRs and optimizing flow metrics (velocity, throughput, lead time, dependencies).",
                    "Led rollout, training and enablement of GitHub Copilot and GenAI workspaces across engineering units, accelerating SDLC delivery speed by up to 45%.",
                    "Managed backlogs and vendor execution under fixed-scope contracts for Legal Tech AI automation and enterprise HR platforms (HCM, total compensation) on OutSystems low-code, eliminating vendor lock-in.",
                    "Oversaw high-volume billing platforms and 24/7 Level 3 ITIL incident management with 100% transactional accuracy and reduced MTTR; directed Customer Success portals and a design system with Figma.",
                ],
            },
            {
                "title": "Full Stack Engineer",
                "company": "Serasa Experian",
                "place": "São Carlos, SP",
                "dates": "Mar 2016 - Apr 2021",
                "bullets": [
                    "Delivered full-stack Java, Spring and cloud engineering for billing and CRM platforms in Core Financial Operations, modernizing mainframe components into cloud-native microservices (Java, Spring Boot, .NET) with CI/CD and automated security checks.",
                    "Provided 24/7 L3 support with Dynatrace and Datadog observability, keeping 100% transactional billing accuracy and reducing MTTR.",
                    "Built self-service portals integrated with Salesforce and OutSystems, and executed a vendor-to-internal insourcing transition for core operations, eliminating vendor lock-in.",
                ],
            },
            AMDOCS,
            XBOT,
            BERNARDIN,
        ],
        "projects": [
            "DataSocIAl (Engineer & Founder, 2025 - Present): ONGanizator, a social-impact governance and fundraising platform (Next.js, NestJS). Live MVP: wesleyzilva.github.io/ONGanizator",
            "#askToTPM: CV-grounded agent on my portfolio that answers with sources and checks job descriptions (React, Vite).",
            "AppliedAIEngineer: AI Engineering postgraduate labs in TensorFlow.js (recommender system, YOLO computer vision).",
        ],
    },
    {
        "file": "CV_ATS_ITCoordinator_WesleySilva.pdf",
        "title": "Wesley Gomes da Silva - IT Coordinator - CV",
        "keywords": "IT Coordinator, Tech Project Manager, Applied AI Engineer, Payments Data, ITIL, ITSM, DevSecOps, Databricks, Incident Management, Vendor Management, SAFe, PSM III",
        "headline": "IT Coordinator | Tech Project Manager | Payments, Data and DevSecOps | PSM III",
        "summary": (
            "IT Coordinator and Senior Project Manager with 14+ years in mission-critical systems for payments, billing, HR Tech, Legal "
            "Tech and telecom. Coordinates engineering squads and vendors end to end across LATAM, US, UK, South Africa and India: "
            "planning, fixed-scope delivery governance, 24/7 ITIL incident management, DevSecOps compliance and executive reporting. "
            "Combines a hands-on Java, Spring Boot, Angular and .NET background with ITSM discipline, Databricks/Spark data platforms and "
            "Agile delivery (SAFe, PI Planning). Based in Brazil and ready for remote work."
        ),
        "highlights": [
            "Eliminated 1,200+ vulnerabilities and reduced active security risk by 90% in 6 months across 100+ applications while maintaining PCI-DSS and LGPD compliance.",
            "100% transactional accuracy for R$500M+ per month in payment flows through a Databricks/Spark migration under BACEN and FEBRABAN regulation.",
            "100% transactional billing accuracy and drastically reduced MTTR with 24/7 Level 3 ITIL operations and Dynatrace/Datadog observability.",
            "Eliminated vendor lock-in with vendor-to-internal insourcing programs across HR Tech, Legal Tech AI, EdTech and core billing operations.",
        ],
        "competencies": [
            ("IT Coordination and Operations", "IT Team Coordination, Squad and Vendor Management, Fixed-Scope Delivery Governance, Insourcing, 24/7 L2/L3 Incident Management, ITIL, ITSM, ServiceNow, Remedy, Clarify CRM, SLA Governance, MTTR, Root Cause Analysis, Knowledge Transfer, Lean Six Sigma Yellow Belt, Executive Reporting"),
            ("Data and Platforms", "Databricks, Apache Spark, MLOps, Data Lakehouse, Datadog, Dynatrace, Billing Systems, Oracle, PL/SQL, Pentaho ETL, Power BI, Tableau"),
            ("Security and Compliance", "DevSecOps, Veracode, Rapid7, Wiz, Checkmarx, PCI-DSS, LGPD, BACEN, FEBRABAN"),
            ("Engineering and Cloud", "Java, Spring Boot, Angular, JavaScript, .NET, OutSystems (Low-Code), Salesforce, Unix/Linux, Shell Script, CI/CD, GitHub Actions, AWS (migration), Kubernetes, Terraform (IaC), Azure, GCP, Docker, Tuxedo, WebLogic"),
            ("Agile and Tools", "Scrum (PSM III), SAFe, PI Planning, Kanban, OKRs, DORA Metrics, Jira, Azure DevOps, Confluence, Figma, GitHub Copilot, Generative AI"),
        ],
        "experience": [
            {
                "title": "Applied AI Engineer | Payments Data",
                "company": "Serasa Experian (Flexpag)",
                "place": "Pato Branco, PR",
                "dates": "Aug 2026 - Present",
                "bullets": [
                    "Lead key engineering projects for a digital payments and billing fintech without a formal Product Owner, including a Hub integration with a White Label frontend and API integrations with clients.",
                    "Own technical product discovery for high-volume B2B payment flows with Databricks, Amplitude and Datadog, reducing checkout transaction drop-offs by 20% and cutting PRD delivery cycles by 35% with GenAI workflows.",
                ],
            },
            {
                "title": "IT Coordinator | Tech Project Manager",
                "company": "Serasa Experian (Flexpag)",
                "place": "Recife, PE",
                "dates": "Nov 2024 - Aug 2026",
                "bullets": [
                    "Structured and ran the AWS cloud migration workstream with Kubernetes and Terraform (infrastructure as code), one of three post-acquisition workstreams alongside cybersecurity and data.",
                    "Built and ran a DevSecOps guardrail framework across 100+ applications with Veracode, Rapid7 and Wiz within a cybersecurity remediation and AWS cloud migration program, eliminating 1,200+ vulnerabilities and reducing security risk by 90% in 6 months while maintaining PCI-DSS and LGPD compliance.",
                    "Orchestrated end-to-end migration of legacy analytics to Databricks and Apache Spark with MLOps, delivering 100% transactional accuracy for R$500M+ per month under strict BACEN and FEBRABAN constraints.",
                ],
            },
            {
                "title": "Agile Delivery Manager",
                "company": "Serasa Experian (Shared Services)",
                "place": "São Carlos, SP",
                "dates": "Apr 2021 - Nov 2024",
                "bullets": [
                    "Managed global delivery across UK, US and LATAM, coordinating PI Planning and Agile governance for 5 international squads (35+ members) and optimizing flow metrics (velocity, throughput, lead time, dependencies).",
                    "Oversaw high-volume transactional billing platforms and 24/7 Level 3 ITIL incident management, guaranteeing 100% transactional accuracy and drastically reducing MTTR.",
                    "Led squads and vendor hiring under fixed-scope contracts for enterprise HR platforms (HCM, total compensation, OutSystems low-code), eliminating third-party dependencies and improving executive visibility.",
                    "Managed backlog, scope baseline and execution of AI-driven Legal Tech applications under fixed-scope contracts, cutting legal document review time.",
                    "Led rollout and training of GitHub Copilot and GenAI workspaces across engineering units, accelerating SDLC delivery speed by up to 45%.",
                ],
            },
            {
                "title": "Full Stack Engineer",
                "company": "Serasa Experian",
                "place": "São Carlos, SP",
                "dates": "Mar 2016 - Apr 2021",
                "bullets": [
                    "Executed a vendor-to-internal insourcing transition for core system operations, eliminating vendor lock-in, reducing third-party operational costs and retaining critical domain knowledge in-house.",
                    "Delivered billing engineering and 24/7 L3 support with Dynatrace and Datadog observability, maintaining 100% transactional billing accuracy and reducing MTTR.",
                    "Led modernization of legacy mainframe components into cloud-native microservices (Java, Spring Boot, .NET) with CI/CD pipelines and automated security checks in release flows.",
                    "Built self-service administrative portals and integrated Salesforce and OutSystems, reducing manual support requests and ensuring interoperability.",
                ],
            },
            AMDOCS,
            XBOT,
            BERNARDIN,
        ],
        "projects": [],
    },
]


def build_styles():
    return {
        "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=19, leading=22, textColor=black),
        "headline": ParagraphStyle("headline", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=HexColor("#1f3a5f")),
        "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=9, leading=12),
        "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=10.5, leading=13, spaceBefore=6, spaceAfter=1, textColor=HexColor("#1f3a5f")),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=9.4, leading=11.8),
        "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=9.6, leading=12, spaceBefore=4),
        "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=9.3, leading=11.5, leftIndent=12, bulletIndent=2, spaceBefore=1),
    }


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def link(url):
    shown = url.replace("https://", "").rstrip("/")
    return f'<link href="{url}">{esc(shown)}</link>'


def section(title, styles):
    return [
        Paragraph(title, styles["section"]),
        HRFlowable(width="100%", thickness=0.6, color=HexColor("#1f3a5f"), spaceBefore=0, spaceAfter=3),
    ]


def titled(title, first, styles, room=0.9):
    return [CondPageBreak(room * inch)] + section(title, styles) + [first]


def bullet(text, styles):
    return Paragraph(esc(text), styles["bullet"], bulletText="•")


def build_story(cv, styles):
    comp_style = ParagraphStyle("comp", parent=styles["body"], spaceBefore=1.5)
    story = [
        Paragraph(esc(CONTACT["name"]), styles["name"]),
        Paragraph(esc(cv["headline"]), styles["headline"]),
        Spacer(1, 3),
        Paragraph(f"{esc(CONTACT['location'])} | {esc(CONTACT['phone'])} | {esc(CONTACT['email'])}", styles["contact"]),
        Paragraph(
            f"LinkedIn: {link(CONTACT['linkedin'])} | GitHub: {link(CONTACT['github'])} | Portfolio: {link(CONTACT['portfolio'])}",
            styles["contact"],
        ),
    ]
    story += titled("PROFESSIONAL SUMMARY", Paragraph(esc(cv["summary"]), styles["body"]), styles)

    story += titled("KEY ACHIEVEMENTS", bullet(cv["highlights"][0], styles), styles)
    story += [bullet(item, styles) for item in cv["highlights"][1:]]

    first_label, first_items = cv["competencies"][0]
    story += titled("CORE COMPETENCIES", Paragraph(f"<b>{esc(first_label)}:</b> {esc(first_items)}", comp_style), styles)
    for label, items in cv["competencies"][1:]:
        story.append(Paragraph(f"<b>{esc(label)}:</b> {esc(items)}", comp_style))

    story += [CondPageBreak(1.1 * inch)] + section("PROFESSIONAL EXPERIENCE", styles)
    for job in cv["experience"]:
        header = f"{esc(job['title'])} | {esc(job['company'])} | {esc(job['place'])} | {esc(job['dates'])}"
        story.append(CondPageBreak(0.7 * inch))
        story.append(Paragraph(header, styles["role"]))
        story += [bullet(item, styles) for item in job["bullets"]]

    if cv["projects"]:
        story += titled("SELECTED PROJECTS", bullet(cv["projects"][0], styles), styles)
        story += [bullet(item, styles) for item in cv["projects"][1:]]

    story += titled("CERTIFICATIONS", Paragraph(esc(" | ".join(CERTIFICATIONS)), styles["body"]), styles)

    story += titled(
        "HONORS AND PUBLICATIONS",
        Paragraph(f"<b>Honors and Awards:</b> {esc(' | '.join(HONORS))}", styles["body"]),
        styles,
    )
    story.append(Paragraph(f"<b>Publications:</b> {esc(' | '.join(PUBLICATIONS))}", comp_style))

    education = [
        Paragraph(
            f"<b>{esc(entry['school'])}</b> | {esc(entry['detail'])} | {esc(entry['dates'])}",
            ParagraphStyle("edu", parent=styles["body"], spaceBefore=2),
        )
        for entry in EDUCATION
    ]
    story += [CondPageBreak(1.0 * inch)] + section("EDUCATION", styles) + education

    story += titled("LANGUAGES", Paragraph(esc(LANGUAGES), styles["body"]), styles, room=0.6)
    return story


def render(cv, output_dir):
    path = output_dir / cv["file"]
    doc = SimpleDocTemplate(
        str(path),
        pagesize=LETTER,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
        title=cv["title"],
        author=CONTACT["name"],
        subject="Curriculum Vitae",
        keywords=cv["keywords"],
    )
    doc.build(build_story(cv, build_styles()))
    return path


def check(path):
    """Validate the text layer the way an ATS parser would see it."""
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    text = "\n".join(page.extract_text() for page in reader.pages)
    problems = []

    if len(reader.pages) > 2:
        problems.append(f"{len(reader.pages)} pages (max 2)")

    for heading in ("PROFESSIONAL SUMMARY", "CORE COMPETENCIES", "PROFESSIONAL EXPERIENCE", "CERTIFICATIONS", "EDUCATION", "LANGUAGES"):
        if heading not in text:
            problems.append(f"missing heading {heading}")

    for needle in (CONTACT["email"], CONTACT["phone"], "linkedin.com/in/wesleyzilva", "Serasa Experian"):
        if needle not in text:
            problems.append(f"contact/field not intact in text layer: {needle}")

    lines = [line for line in text.splitlines() if line.strip()]
    average_words = sum(len(line.split()) for line in lines) / max(len(lines), 1)
    if average_words < 5:
        problems.append(f"fragmented text layer ({average_words:.1f} words/line)")

    if re.search(r"[^\x00-\x7F\u00C0-\u00FF•]", text):
        problems.append("characters outside Latin-1 found")

    fonts = set()
    for page in reader.pages:
        for font in (page["/Resources"].get("/Font") or {}).values():
            fonts.add(font.get_object()["/BaseFont"])

    status = "OK" if not problems else "PROBLEMS"
    print(f"[{status}] {path.name}: {len(reader.pages)} pages, {len(lines)} lines, {average_words:.1f} words/line, fonts={sorted(fonts)}")
    for problem in problems:
        print(f"    - {problem}")
    return not problems


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=OUTPUT_DIR, help="output directory (default: public/)")
    parser.add_argument("--check", action="store_true", help="validate the generated text layer")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    ok = True
    for cv in CVS:
        path = render(cv, args.out)
        print(f"wrote {path}")
        if args.check:
            ok = check(path) and ok
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
