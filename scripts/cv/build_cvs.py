"""Build every CV (PDF) of Wesley Silva from scripts/cv/content/<lang>.json.

One content file per language keeps the CVs in step with the portfolio: the same headline,
the last four of 20+ projects, the hands-on stack and the LinkedIn roles and dates.

Layout: the Harvard resume format, ATS-friendly.
- Name and contact centered on top, then Summary, Professional Experience, Projects, Education and Skills.
- Each job: company in capitals with the location on the right; title in italics with the dates on the right.
- Bullets start with a verb, carry no pronouns and follow the XYZ formula used by Wonsulting:
  "Accomplished [X] as measured by [Y], by doing [Z]".

ATS rules followed on purpose:
- single column, no tables, text boxes, images or icons (the right-hand dates are plain text)
- one graphic only: a QR code to the portfolio in the top corner of page 1, drawn as vector squares outside the
  text flow, so the text layer an ATS reads is the same with or without it
- standard section names and a standard font
- real text layer in reading order, real "•" bullets, plain dates
- plain URLs written out as visible text
- 2 pages maximum, with document metadata filled in

The QR code and the portfolio link carry utm_source=cv-<lang> (plus -itc for the IT Coordinator CV), so GA4
shows which CV brought a visit. The QR code opens the portfolio; the written link adds utm_medium=link.

Each CV also gets a short link, public/cv/<code>/ (en, pt, es, fr, zh, ar, hi, en-itc, pt-itc), and its QR code
(qr.svg). When someone asks #askToTPM for the CV on a computer, the chat shows that QR code: scanned with a phone,
the short link counts the download in GA4 (cv_download_click, section chat_qr) and opens the PDF on the phone.

Renderers:
- en, pt, es, fr: ReportLab with Times (WinAnsi). These are the ATS CVs.
- zh, ar, hi: Chromium through Playwright, because Chinese needs CJK fonts, Arabic joins right to left and
  Devanagari forms conjuncts, and ReportLab does not shape text.

Usage:
    pip install -r scripts/cv/requirements.txt
    python scripts/cv/build_cvs.py              # build every CV into public/ (zh, ar, hi need Playwright)
    python scripts/cv/build_cvs.py --lang pt    # one language
    python scripts/cv/build_cvs.py --force      # also rebuild the zh, ar and hi CVs whose content did not change
    python scripts/cv/build_cvs.py --check      # CI: rebuild the ReportLab CVs, verify every PDF and the manifest

Rebuilds are byte-identical while the content is unchanged: each PDF keeps the creation time stored in
scripts/cv/manifest.json next to the hash of its content, so git only shows a PDF when its CV changed.
"""

import argparse
import base64
import hashlib
import html
import itertools
import json
import math
import os
import re
import shutil
import sys
import tempfile
import time
from pathlib import Path

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import black
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4, LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import CondPageBreak, Flowable, HRFlowable, Paragraph, SimpleDocTemplate, Spacer
from reportlab.pdfbase.pdfmetrics import stringWidth

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = Path(__file__).resolve().parent / "content"
MANIFEST = Path(__file__).resolve().parent / "manifest.json"
OUTPUT_DIR = ROOT / "public"
FONTS = ROOT / "node_modules" / "@fontsource"

LANGS = ["en", "pt", "es", "fr", "zh", "ar", "hi"]
CHROMIUM_LANGS = {"zh", "ar", "hi"}
# Bump when a layout changes, so the manifest asks for a rebuild of the Chromium CVs.
TEMPLATE_VERSION = "4"

CONTACT = {
    "name": "Wesley Gomes da Silva",
    "phone": "+55 16 99721-2966",
    "email": "wesley.zilva@gmail.com",
    "linkedin": "https://www.linkedin.com/in/wesleyzilva/",
    "github": "https://github.com/wesleyzilva",
    "portfolio": "https://wesleyzilva.github.io/portfolio",
}


SHORT_DIR = "cv"
INDEX_HTML = ROOT / "index.html"

# The QR code: 0.62 in with its 4-module quiet zone (about 0.38 mm a module), 0.18 in from the top and the outer
# edge of page 1. That keeps it above the headline, which on the longest CVs runs almost the full width.
QR_SIZE = 0.62 * inch
QR_INSET = 0.18 * inch


def load(lang):
    data = json.loads((CONTENT_DIR / f"{lang}.json").read_text(encoding="utf-8"))
    for cv in data["cvs"]:
        cv["experience"] = [data["roles"][job[1:]] if isinstance(job, str) else job for job in cv["experience"]]
    return data


def content_hash(data, cv):
    """Hash of everything that ends up in one PDF, so CI can tell a stale PDF from a fresh one."""
    shared = {key: value for key, value in data.items() if key not in ("cvs", "roles")}
    payload = json.dumps({"template": TEMPLATE_VERSION, "shared": shared, "cv": cv, "contact": CONTACT}, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def stamp(entry, digest):
    """Creation time of a CV: kept while its content is unchanged, so a rebuild gives the same bytes."""
    if isinstance(entry, dict) and entry.get("sha256") == digest:
        return entry["built"]
    return int(time.time())


def shown(url):
    return url.replace("https://", "").replace("www.", "").rstrip("/")


def source_tag(data, cv):
    """GA4 source of a visit from this CV: cv-<lang>, plus -itc for the IT Coordinator profile."""
    return f"cv-{data['lang']}" + ("-itc" if cv["profile"] == "it-coordinator" else "")


def portfolio_url(data, cv, medium=None):
    url = f"{CONTACT['portfolio']}/?utm_source={source_tag(data, cv)}"
    return f"{url}&utm_medium={medium}" if medium else url


def short_code(data, cv):
    """en, pt, es, fr, zh, ar, hi, and en-itc / pt-itc for the IT Coordinator CVs."""
    return source_tag(data, cv).removeprefix("cv-")


def short_url(data, cv):
    return f"{CONTACT['portfolio']}/{SHORT_DIR}/{short_code(data, cv)}/"


def ga4_id():
    """The GA4 property of the site, read from index.html so it lives in one place."""
    match = re.search(r"gtag\('config', '(G-[A-Z0-9]+)'", INDEX_HTML.read_text(encoding="utf-8"))
    return match.group(1) if match else None


SHORT_PAGE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{title}</title>
<noscript><meta http-equiv="refresh" content="0; url=../../{file}"></noscript>
{analytics}
</head>
<body>
<p><a href="../../{file}">{title}</a></p>
</body>
</html>
"""

SHORT_ANALYTICS = """<script async src="https://www.googletagmanager.com/gtag/js?id={ga}"></script>
<script>
  // Counts the download in GA4 (from the chat QR code, or from the short link itself), then opens the PDF.
  window.dataLayer = window.dataLayer || [];
  function gtag() {{ dataLayer.push(arguments); }}
  gtag('js', new Date());
  gtag('config', '{ga}', {{ send_page_view: false }});
  var opened = false;
  function openCv() {{ if (!opened) {{ opened = true; location.replace('../../{file}'); }} }}
  var section = /[?&]s=qr(&|$)/.test(location.search) ? 'chat_qr' : 'short_link';
  gtag('event', 'cv_download_click', {{ cv_language: '{cv_lang}', cv_profile: '{profile}', cv_file: '{file}', section: section, event_callback: openCv, event_timeout: 1200 }});
  setTimeout(openCv, 1500);
</script>"""


def write_short_link(data, cv, out):
    """public/cv/<code>/: the short link that opens one CV on a phone, and the QR code the chat shows for it."""
    folder = out / SHORT_DIR / short_code(data, cv)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "qr.svg").write_text(qr_svg(f"{short_url(data, cv)}?s=qr"), encoding="utf-8")
    ga = ga4_id()
    analytics = SHORT_ANALYTICS.format(
        ga=ga, file=cv["file"], cv_lang=data["lang"], profile=cv["profile"],
    ) if ga else f'<script>location.replace("../../{cv["file"]}");</script>'
    (folder / "index.html").write_text(
        SHORT_PAGE.format(lang=data["lang"], title=html.escape(f"{cv['title']} (Harvard Resume)"), file=cv["file"], analytics=analytics),
        encoding="utf-8",
    )


def qr_drawing(url):
    drawing = Drawing(QR_SIZE, QR_SIZE)
    drawing.add(QrCodeWidget(url, barLevel="M", barBorder=4, barWidth=QR_SIZE, barHeight=QR_SIZE))
    return drawing


def qr_svg(url):
    """The same QR code as an SVG for the Chromium CVs: one square per module, 4 modules of quiet zone."""
    widget = QrCodeWidget(url, barLevel="M", barBorder=4)
    widget.qr.make()
    size = widget.qr.getModuleCount() + 8
    squares = []
    for row, modules in enumerate(widget.qr.modules):
        column = 0
        for dark, run in itertools.groupby(bool(module) for module in modules):
            count = len(list(run))
            if dark:
                squares.append(f'<rect x="{column + 4}" y="{row + 4}" width="{count}" height="1"/>')
            column += count
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" shape-rendering="crispEdges"><g fill="#000">{"".join(squares)}</g></svg>'


def skill_lines(data, cv):
    labels = data["labels"]
    return cv["skills"] + [
        [labels["certifications"], data["certifications"]],
        [labels["honors"], data["honors"]],
        [labels["publications"], data["publications"]],
        [labels["languages"], data["languages"]],
    ]


# ---------- ReportLab (en, pt, es, fr) ----------

BODY = 10
LEADING = 12


def styles():
    return {
        "name": ParagraphStyle("name", fontName="Times-Bold", fontSize=17, leading=20, alignment=TA_CENTER, textColor=black),
        "headline": ParagraphStyle("headline", fontName="Times-Bold", fontSize=10.5, leading=13, alignment=TA_CENTER),
        "contact": ParagraphStyle("contact", fontName="Times-Roman", fontSize=9.6, leading=11.6, alignment=TA_CENTER),
        "section": ParagraphStyle("section", fontName="Times-Bold", fontSize=10.6, leading=13, spaceBefore=7, spaceAfter=1),
        "body": ParagraphStyle("body", fontName="Times-Roman", fontSize=BODY, leading=LEADING),
        "org": ParagraphStyle("org", fontName="Times-Bold", fontSize=BODY, leading=LEADING),
        "title": ParagraphStyle("title", fontName="Times-Italic", fontSize=BODY, leading=LEADING),
        "right": ParagraphStyle("right", fontName="Times-Roman", fontSize=BODY, leading=LEADING, alignment=TA_RIGHT),
        "bullet": ParagraphStyle("bullet", fontName="Times-Roman", fontSize=BODY, leading=LEADING, leftIndent=12, bulletIndent=2, spaceBefore=0.8),
        "skill": ParagraphStyle("skill", fontName="Times-Roman", fontSize=BODY, leading=LEADING, spaceBefore=1.2),
    }


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Split(Flowable):
    """Text on the left and text on the right of one line (company and place, title and dates),
    as the Harvard template sets them with a tab stop. Drawn as plain text, not as a table."""

    def __init__(self, left, right, left_style, right_style, space_before=0):
        super().__init__()
        self.left = Paragraph(left, left_style)
        self.right = Paragraph(esc(right), right_style)
        self.right_text = right
        self.right_style = right_style
        self.spaceBefore = space_before

    def wrap(self, avail_width, avail_height):
        right_width = stringWidth(self.right_text, self.right_style.fontName, self.right_style.fontSize) + 2
        _, self.left_height = self.left.wrap(avail_width - right_width - 14, avail_height)
        _, self.right_height = self.right.wrap(right_width, avail_height)
        self.width, self.right_width = avail_width, right_width
        self.height = max(self.left_height, self.right_height)
        return avail_width, self.height

    def draw(self):
        self.left.drawOn(self.canv, 0, self.height - self.left_height)
        self.right.drawOn(self.canv, self.width - self.right_width, self.height - self.right_height)


def rl_story(data, cv, st, width):
    labels = data["labels"]
    # The headline stays on one line: a long one (French) gets a slightly smaller size instead of an orphan word.
    # The frame keeps 6 pt of padding on each side.
    headline = st["headline"]
    fit = math.floor((width - 12) / stringWidth(cv["headline"], headline.fontName, 1) * 10) / 10
    if fit < headline.fontSize:
        headline = ParagraphStyle("headline-fit", parent=headline, fontSize=max(9.2, fit))

    def section(title):
        return [CondPageBreak(0.8 * inch), Paragraph(esc(title), st["section"]), HRFlowable(width="100%", thickness=0.7, color=black, spaceBefore=0, spaceAfter=2.5)]

    def bullet(text):
        return Paragraph(esc(text), st["bullet"], bulletText="•")

    contact_a = " | ".join([esc(data["location"]), esc(CONTACT["phone"]), esc(CONTACT["email"])])
    targets = {"linkedin": CONTACT["linkedin"], "github": CONTACT["github"], "portfolio": portfolio_url(data, cv, "link")}
    contact_b = " | ".join(f'<link href="{esc(targets[key])}">{esc(shown(CONTACT[key]))}</link>' for key in ("linkedin", "github", "portfolio"))
    story = [
        Paragraph(esc(CONTACT["name"].upper()), st["name"]),
        Paragraph(esc(cv["headline"]), headline),
        Spacer(1, 1.5),
        Paragraph(contact_a, st["contact"]),
        Paragraph(contact_b, st["contact"]),
    ]
    story += section(labels["summary"]) + [Paragraph(esc(cv["summary"]), st["body"])]

    story += section(labels["experience"])
    for index, job in enumerate(cv["experience"]):
        story.append(CondPageBreak(0.75 * inch))
        story.append(Split(esc(job["company"].upper()), job["place"], st["org"], st["right"], space_before=0 if index == 0 else 4))
        story.append(Split(esc(job["title"]), job["dates"], st["title"], st["right"]))
        story += [bullet(item) for item in job["bullets"]]

    if cv["projects"]:
        story += section(labels["projects"]) + [bullet(item) for item in cv["projects"]]

    story += section(labels["education"])
    for index, entry in enumerate(data["education"]):
        story.append(Split(esc(entry["school"].upper()), entry["place"], st["org"], st["right"], space_before=0 if index == 0 else 2.5))
        story.append(Split(esc(entry["detail"]), entry["dates"], st["title"], st["right"]))

    story += section(labels["skills"])
    colon = labels.get("colon", ":")
    story += [Paragraph(f"<b>{esc(label)}{colon}</b> {esc(items)}", st["skill"]) for label, items in skill_lines(data, cv)]
    return story


def can_winansi(char):
    try:
        char.encode("cp1252")
        return True
    except UnicodeEncodeError:
        return False


def render_reportlab(data, cv, path, built):
    text = json.dumps([cv, data["labels"], data["education"], data["location"]], ensure_ascii=False)
    unsupported = sorted({char for char in text if not can_winansi(char)})
    if unsupported:
        raise SystemExit(f"{path.name}: characters the PDF font cannot draw: {''.join(unsupported)}")
    doc = SimpleDocTemplate(
        str(path),
        pagesize=LETTER if data["page"] == "letter" else A4,
        leftMargin=0.6 * inch,
        rightMargin=0.6 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
        title=cv["title"],
        author=CONTACT["name"],
        subject="Curriculum Vitae",
        keywords=cv["keywords"],
        lang=data["lang"],
    )
    # ReportLab dates the PDF and derives its ID from SOURCE_DATE_EPOCH when it is set.
    os.environ["SOURCE_DATE_EPOCH"] = str(built)
    url = portfolio_url(data, cv)

    def first_page(canvas, doc):
        # Drawn before the text, and only shapes plus a link: the text layer does not change.
        width, height = doc.pagesize
        x, y = width - QR_INSET - QR_SIZE, height - QR_INSET - QR_SIZE
        renderPDF.draw(qr_drawing(url), canvas, x, y)
        canvas.linkURL(url, (x, y, x + QR_SIZE, y + QR_SIZE), relative=0, thickness=0)

    doc.build(rl_story(data, cv, styles(), doc.width), onFirstPage=first_page)


# ---------- Chromium (zh, ar, hi) ----------

SCRIPT_FONTS = {
    "ar": ("noto-sans-arabic", "noto-sans-arabic-arabic"),
    "hi": ("noto-sans-devanagari", "noto-sans-devanagari-devanagari"),
}


def font_face(family, package, stem):
    rules = []
    for weight in (400, 700):
        woff2 = FONTS / package / "files" / f"{stem}-{weight}-normal.woff2"
        encoded = base64.b64encode(woff2.read_bytes()).decode("ascii")
        rules.append(f"@font-face {{ font-family: '{family}'; font-weight: {weight}; src: url(data:font/woff2;base64,{encoded}) format('woff2'); }}")
    return "\n".join(rules)


def chromium_html(data, cv):
    lang = data["lang"]
    rtl = lang == "ar"
    faces = [font_face("CV Latin", "noto-sans", "noto-sans-latin")]
    if lang in SCRIPT_FONTS:
        faces.insert(0, font_face("CV Script", *SCRIPT_FONTS[lang]))
        family = "'CV Script', 'CV Latin', sans-serif"
    else:
        family = "'Noto Sans CJK SC', 'CV Latin', sans-serif"
    labels = data["labels"]
    e = html.escape
    # Contact details, names and dates stay left to right inside an Arabic page.
    ltr = lambda text: f'<bdi dir="ltr">{e(text)}</bdi>'
    # A line with Arabic words is left to the bidi algorithm; a Latin-only line is kept left to right.
    maybe_ltr = lambda text: e(text) if any("\u0590" <= char <= "\u08ff" for char in text) else ltr(text)
    link = lambda url, text=None: f'<a href="{e(url)}">{ltr(text or shown(url))}</a>'
    qr_url = portfolio_url(data, cv)
    qr_image = base64.b64encode(qr_svg(qr_url).encode("utf-8")).decode("ascii")

    def bullets(items):
        return "<ul>" + "".join(f"<li>{e(item)}</li>" for item in items) + "</ul>"

    def split(left, right, kind):
        return f'<div class="split {kind}"><span>{left}</span><span class="right">{right}</span></div>'

    parts = [
        f'<a class="qr" href="{e(qr_url)}"><img src="data:image/svg+xml;base64,{qr_image}" alt=""></a>',
        f"<h1>{e(CONTACT['name'].upper())}</h1>",
        f'<p class="headline">{maybe_ltr(cv["headline"])}</p>',
        f'<p class="contact">{e(data["location"])} | {ltr(CONTACT["phone"])} | {ltr(CONTACT["email"])}</p>',
        f'<p class="contact">{link(CONTACT["linkedin"])} | {link(CONTACT["github"])} | {link(portfolio_url(data, cv, "link"), shown(CONTACT["portfolio"]))}</p>',
        f"<h2>{e(labels['summary'])}</h2><p>{e(cv['summary'])}</p>",
        f"<h2>{e(labels['experience'])}</h2>",
    ]
    for job in cv["experience"]:
        parts.append(
            '<div class="job">'
            + split(ltr(job["company"].upper()), e(job["place"]), "org")
            + split(e(job["title"]), e(job["dates"]), "title")
            + bullets(job["bullets"])
            + "</div>"
        )
    if cv["projects"]:
        parts.append(f"<h2>{e(labels['projects'])}</h2>{bullets(cv['projects'])}")
    parts.append(f"<h2>{e(labels['education'])}</h2>")
    for entry in data["education"]:
        parts.append('<div class="edu">' + split(ltr(entry["school"].upper()), e(entry["place"]), "org") + split(e(entry["detail"]), e(entry["dates"]), "title") + "</div>")
    colon = e(labels.get("colon", ":"))
    parts.append(f"<h2>{e(labels['skills'])}</h2>" + "".join(f'<p class="skill"><b>{e(label)}{colon}</b> {e(items)}</p>' for label, items in skill_lines(data, cv)))

    css = f"""
{chr(10).join(faces)}
@page {{ size: A4; margin: 12.7mm 15mm; }}
@page :first {{ margin-top: 0.18in; }}
html {{ font-family: {family}; font-size: 9.2pt; line-height: 1.3; color: #000; }}
/* Chromium clips anything in the page margins, so page 1 starts 0.18 in from the top and the QR code sits in the
   top corner of the page area, above the headline; flow-root keeps the name's top margin inside the body. */
body {{ position: relative; display: flow-root; margin: 0; }}
.qr {{ position: absolute; top: 0; inset-inline-end: 0; width: 0.62in; height: 0.62in; }}
.qr img {{ display: block; width: 100%; height: 100%; }}
h1 {{ margin: calc(12.7mm - 0.18in) 0 0; font-size: 16pt; line-height: 1.2; text-align: center; }}
.headline {{ margin: 1pt 0 2pt; font-size: 10pt; font-weight: 700; text-align: center; }}
.contact {{ margin: 0; font-size: 9pt; text-align: center; }}
a {{ color: inherit; text-decoration: none; }}
h2 {{ margin: 7pt 0 2.5pt; padding-bottom: 1pt; border-bottom: 0.7pt solid #000; font-size: 10.2pt; break-after: avoid; }}
p {{ margin: 0; }}
.split {{ display: flex; justify-content: space-between; gap: 10pt; }}
.split .right {{ flex: none; }}
.org {{ font-weight: 700; }}
.org .right {{ font-weight: 400; }}
.title {{ font-style: {'normal' if lang == 'zh' else 'italic'}; }}
.job {{ margin-top: 4pt; }}
.edu {{ margin-top: 2.5pt; }}
.job .split, .edu .split {{ break-after: avoid; }}
ul {{ margin: 0; padding-inline-start: 12pt; }}
li {{ margin-top: 0.8pt; }}
.skill {{ margin-top: 1.2pt; }}
"""
    return f"""<!doctype html>
<html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}">
<head><meta charset="utf-8"><title>{e(cv['title'])}</title><style>{css}</style></head>
<body>{''.join(parts)}</body>
</html>"""


def render_chromium(jobs):
    """jobs: list of (data, cv, path, built). One browser for all of them."""
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        browser = p.chromium.launch()
        page = browser.new_page()
        for data, cv, path, built in jobs:
            source = Path(tmp) / f"{path.stem}.html"
            source.write_text(chromium_html(data, cv), encoding="utf-8")
            page.goto(source.as_uri())
            page.evaluate("document.fonts.ready")
            page.pdf(path=str(path), prefer_css_page_size=True, print_background=True, tagged=True)
            set_metadata(path, cv, built)
        browser.close()


def set_metadata(path, cv, built):
    from pypdf import PdfReader, PdfWriter

    writer = PdfWriter(clone_from=PdfReader(str(path)))
    date = time.strftime("D:%Y%m%d%H%M%SZ", time.gmtime(built))
    writer.add_metadata({
        "/Title": cv["title"],
        "/Author": CONTACT["name"],
        "/Subject": "Curriculum Vitae",
        "/Keywords": cv["keywords"],
        "/CreationDate": date,
        "/ModDate": date,
    })
    with open(path, "wb") as handle:
        writer.write(handle)


# ---------- Checks ----------

def check(data, cv, path):
    """Validate a PDF the way an ATS parser would see it."""
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    # Chromium spaces words with two blanks in the text layer; ATS parsers collapse them, so the checks do too.
    flat = re.sub(r"[ \t]+", " ", text)
    problems = []
    if len(reader.pages) > 2:
        problems.append(f"{len(reader.pages)} pages (max 2)")
    if CONTACT["email"] not in flat:
        problems.append("email not intact in the text layer")
    if "SERASA EXPERIAN" not in flat:
        problems.append("company names not readable in the text layer")
    if data["lang"] not in CHROMIUM_LANGS:
        # Latin-script CVs: every heading and contact field readable, text not fragmented.
        for key in ("summary", "experience", "education", "skills"):
            if data["labels"][key] not in flat:
                problems.append(f"missing heading {data['labels'][key]}")
        for needle in (CONTACT["phone"], "linkedin.com/in/wesleyzilva", "Databricks", cv["headline"].split(" | ")[0]):
            if needle not in flat:
                problems.append(f"field not intact in the text layer: {needle}")
        lines = [line for line in text.splitlines() if line.strip()]
        average = sum(len(line.split()) for line in lines) / max(len(lines), 1)
        if average < 5:
            problems.append(f"fragmented text layer ({average:.1f} words/line)")
    links = [annot.get_object().get("/A", {}).get("/URI") for annot in reader.pages[0].get("/Annots") or []]
    if portfolio_url(data, cv) not in links:
        problems.append("no portfolio QR code link on page 1")
    for legacy in cv["legacy"]:
        if (path.parent / legacy).read_bytes() != path.read_bytes():
            problems.append(f"legacy copy {legacy} differs")
    status = "OK" if not problems else "PROBLEMS"
    print(f"[{status}] {path.name}: {len(reader.pages)} pages")
    for problem in problems:
        print(f"    - {problem}")
    return not problems


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=OUTPUT_DIR, help="output directory (default: public/)")
    parser.add_argument("--lang", choices=LANGS, action="append", help="build only these languages")
    parser.add_argument("--force", action="store_true", help="rebuild the Chromium CVs even when their content did not change")
    parser.add_argument("--check", action="store_true", help="CI: rebuild the ReportLab CVs and verify every PDF and the manifest")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)

    langs = [lang for lang in (args.lang or LANGS) if (CONTENT_DIR / f"{lang}.json").exists()]
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    ok = True
    chromium_jobs, built = [], []

    for lang in langs:
        data = load(lang)
        for cv in data["cvs"]:
            path = args.out / cv["file"]
            digest = content_hash(data, cv)
            entry = manifest.get(cv["file"])
            fresh = isinstance(entry, dict) and entry.get("sha256") == digest
            when = stamp(entry, digest)
            if args.check and not fresh:
                # The committed PDF (and the manifest) must come from the current content.
                print(f"[STALE] {cv['file']}: content changed since the PDF was built; run python scripts/cv/build_cvs.py --lang {lang}")
                ok = False
            if lang in CHROMIUM_LANGS:
                # CI has no Chromium, and an unchanged CV is left alone so git shows no new bytes.
                if not args.check and (args.force or not fresh or not path.exists()):
                    chromium_jobs.append((data, cv, path, when))
                elif not args.check:
                    print(f"up to date {cv['file']}")
            else:
                render_reportlab(data, cv, path, when)
                print(f"wrote {cv['file']}")
            manifest[cv["file"]] = {"sha256": digest, "built": when}
            built.append((data, cv, path))

    if chromium_jobs:
        render_chromium(chromium_jobs)
        for _, cv, _, _ in chromium_jobs:
            print(f"wrote {cv['file']}")

    # Old file names keep working: each gets a copy of the current CV in the same language.
    for _, cv, path in built:
        for legacy in cv["legacy"]:
            shutil.copyfile(path, path.parent / legacy)

    # The short link and QR code of each CV (written in CI too, so they always match the CVs being deployed).
    for data, cv, _ in built:
        write_short_link(data, cv, args.out)

    for data, cv, path in built:
        ok = check(data, cv, path) and ok

    if not args.lang:
        # A renamed CV leaves its old name behind: keep only the files built now.
        manifest = {name: entry for name, entry in manifest.items() if name in {cv["file"] for _, cv, _ in built}}
    if not args.check and args.out == OUTPUT_DIR:
        MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
