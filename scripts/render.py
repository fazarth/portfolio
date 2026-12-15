"""Shared HTML shell, navigation, footer, Nexy dialog, and icon helpers."""

import html
import json
from urllib.parse import quote

from content_home import COMMON, EMAIL, HOME, NAV, NEYY, WA_NUMBER
from content_services import SERVICES, SERVICE_SLUGS

SITE = "https://www.nexwave.tech"
OG_IMAGE = SITE + "/assets/og-image.jpg"
DEFAULT_ROBOTS = (
    "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
)

ICON_PATHS = {
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "arrowRight": '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    "external": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "message": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    "sparkles": '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
    "close": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "send": '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "mapPin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    "target": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    "code": '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    "layers": '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    "pen": '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    "cloud": '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    "rocket": '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    "card": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    "plug": '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "mic": '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/>',
    "wallet": '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 11h-6a2 2 0 0 0 0 4h6z"/>',
    "box": '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3.3 8.3 8.7 4.9 8.7-4.9"/><path d="M12 22V13"/>',
    "factory": '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
    "pos": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    "lms": '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    "sliders": '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
}

PRODUCT_ICON = {
    "voice": "mic",
    "finance": "wallet",
    "team": "users",
    "warehouse": "box",
    "factory": "factory",
    "pos": "pos",
    "lms": "lms",
    "custom": "sliders",
}

CTA = {
    "en": {
        "title": "Have a similar product or workflow in mind?",
        "lead": "Tell us what you want to build or improve. We will reply with a practical scope, timeline, and starting range.",
        "start": "Start a Project",
        "nexy": "Ask Nexy for an Estimate",
    },
    "id": {
        "title": "Punya kebutuhan produk atau alur kerja serupa?",
        "lead": "Ceritakan apa yang ingin Anda bangun atau perbaiki. Kami membalas dengan lingkup, timeline, dan kisaran biaya yang praktis.",
        "start": "Mulai Proyek",
        "nexy": "Tanya Estimasi ke Nexy",
    },
}


def esc(value):
    return html.escape("" if value is None else str(value), quote=True)


def abs_url(path):
    if not path.startswith("/"):
        path = "/" + path
    return SITE + path


def svg_icon(name, cls="icon"):
    inner = ICON_PATHS.get(name, ICON_PATHS["layers"])
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{inner}</svg>'


def brand_mark():
    return (
        '<span class="brand-mark" aria-hidden="true">'
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" '
        'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'
        '<path d="M3 16V8l4.5 4L12 6l4.5 6L21 8v8"/></svg></span>'
    )


def wa_link(message=None):
    base = f"https://wa.me/{WA_NUMBER}"
    return base + ("?text=" + quote(message) if message else "")


def head(
    lang,
    title,
    desc,
    path,
    alternates=None,
    og_type="website",
    jsonld_blocks=None,
    robots=None,
    canonical=True,
):
    alternate_links = ""
    for hreflang, alt_path in alternates or []:
        alternate_links += f'\n    <link rel="alternate" hreflang="{esc(hreflang)}" href="{esc(abs_url(alt_path))}">'
    canonical_tag = (
        f'\n    <link rel="canonical" href="{esc(abs_url(path))}">' if canonical else ""
    )
    og_url = (
        f'\n    <meta property="og:url" content="{esc(abs_url(path))}">'
        if canonical
        else ""
    )
    locale = "en_US" if lang == "en" else "id_ID"
    robots_value = robots or DEFAULT_ROBOTS
    ld_html = ""
    for block in jsonld_blocks or []:
        payload = json.dumps(block, ensure_ascii=False, indent=2).replace("</", "<\\/")
        ld_html += (
            f'\n    <script type="application/ld+json">\n{payload}\n    </script>'
        )
    return f'''<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{esc(title)}</title>
    <meta name="description" content="{esc(desc)}">
    <meta name="robots" content="{esc(robots_value)}">
    <meta name="author" content="NexWave Tech">
    <meta name="theme-color" content="#0056D2">{canonical_tag}{alternate_links}
    <meta property="og:type" content="{esc(og_type)}">
    <meta property="og:title" content="{esc(title)}">
    <meta property="og:description" content="{esc(desc)}">
    <meta property="og:site_name" content="NexWave Tech">
    <meta property="og:locale" content="{locale}">{og_url}
    <meta property="og:image" content="{OG_IMAGE}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="NexWave Tech — software house, SaaS and AI automation">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{esc(title)}">
    <meta name="twitter:description" content="{esc(desc)}">
    <meta name="twitter:image" content="{OG_IMAGE}">
    <link rel="icon" href="/assets/favicon.ico" sizes="any">
    <link rel="apple-touch-icon" href="/assets/logo-small.png">
    <link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/style.css">
    <script src="/js/site.js" defer></script>{ld_html}'''


def navbar(lang, home, en_href, id_href):
    n = NAV[lang]
    c = COMMON[lang]
    home_href = "/" if lang == "en" else "/landing-id"
    prefix = "" if home else home_href
    cta_href = f"{prefix}#contact"

    items = []
    for sec, label in n["links"]:
        items.append(
            f'<li><a class="nav-link" href="{prefix}#{sec}">{esc(label)}</a></li>'
        )
    items.append(
        f'<li class="nav-drawer-cta"><a class="btn btn-primary" href="{cta_href}">{esc(n["cta"])}</a></li>'
    )

    en_active = " active" if lang == "en" else ""
    id_active = " active" if lang == "id" else ""
    lang_switch = (
        f'<nav class="lang-toggle" aria-label="{esc(c["lang_label"])}">'
        f'<a class="lang-btn{en_active}" href="{esc(en_href)}" hreflang="en" lang="en" aria-label="{esc(c["en_label"])}">EN</a>'
        f'<a class="lang-btn{id_active}" href="{esc(id_href)}" hreflang="id" lang="id" aria-label="{esc(c["id_label"])}">ID</a>'
        "</nav>"
    )
    brand = (
        f'<a href="{home_href}" class="brand" aria-label="{esc(c["home_label"])}">'
        f'{brand_mark()}<span>NexWave<span class="text-accent">Tech</span></span></a>'
    )
    return f'''<header class="navbar" id="navbar">
        <div class="container nav-container">
            {brand}
            <ul class="nav-links" id="navLinks">
                {"".join(items)}
            </ul>
            <div class="nav-actions">
                {lang_switch}
                <a href="{cta_href}" class="btn btn-primary btn-sm nav-cta-btn">{esc(n["cta"])}</a>
            </div>
            <button class="nav-toggle" id="navToggle" type="button" aria-label="{esc(n["menu_label"])}" aria-expanded="false" aria-controls="navLinks">
                <span></span><span></span><span></span>
            </button>
        </div>
    </header>'''


def footer(lang):
    c = COMMON[lang]
    home_href = "/" if lang == "en" else "/landing-id"
    services = SERVICES[lang]
    privacy_href = "/privacy" if lang == "en" else "/privasi"
    terms_href = "/terms" if lang == "en" else "/syarat-ketentuan"

    service_prefix = "/services" if lang == "en" else "/layanan"
    service_links = "".join(
        f'<li><a href="{service_prefix}/{slug}">{esc(services[slug]["short"])}</a></li>'
        for slug in SERVICE_SLUGS
    )
    product_links = (
        f'<li><a href="https://talkozy.web.id" target="_blank" rel="noopener noreferrer">Talkozy</a></li>'
        f'<li><a href="https://hematin.biz.id" target="_blank" rel="noopener noreferrer">Hematin</a></li>'
        f'<li><a href="https://team.nexwave.tech" target="_blank" rel="noopener noreferrer">NexWaveTeam</a></li>'
        f'<li><a href="{home_href}#products">Enterprise WMS</a></li>'
        f'<li><a href="{home_href}#products">Resto &amp; Cafe POS</a></li>'
        f'<li><a href="{home_href}#products">{esc(c["footer_all_projects"])}</a></li>'
    )
    company_links = (
        f'<li><a href="{home_href}#about">{esc(c["footer_about"])}</a></li>'
        f'<li><a href="{home_href}#process">{esc(c["footer_process"])}</a></li>'
        f'<li><a href="{home_href}#pricing">{esc(c["footer_pricing"])}</a></li>'
        f'<li><a href="{home_href}#faq">{esc(c["footer_faq"])}</a></li>'
        f'<li><a href="{home_href}#contact">{esc(c["footer_contact"])}</a></li>'
        f'<li><a href="/status">{esc(c["footer_status"])}</a></li>'
    )
    case_prefix = "/case-studies" if lang == "en" else "/studi-kasus"
    resource_links = (
        f'<li><a href="{case_prefix}/talkozy">{esc(c["footer_case_talkozy"])}</a></li>'
        f'<li><a href="{case_prefix}/hematin">{esc(c["footer_case_hematin"])}</a></li>'
        f'<li><a href="{privacy_href}">{esc(c["footer_privacy"])}</a></li>'
        f'<li><a href="{terms_href}">{esc(c["footer_terms"])}</a></li>'
        f'<li><a href="/sitemap.xml">Sitemap</a></li>'
    )
    return f'''<footer class="footer" id="siteFooter">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="{home_href}" class="brand" aria-label="{esc(c["home_label"])}">{brand_mark()}<span>NexWave<span class="text-accent">Tech</span></span></a>
                    <p>{esc(c["footer_blurb"])}</p>
                    <a class="footer-mail" href="mailto:{EMAIL}">{svg_icon("mail")}{EMAIL}</a>
                </div>
                <div class="footer-col">
                    <h3>{esc(c["footer_services"])}</h3>
                    <ul>{service_links}</ul>
                </div>
                <div class="footer-col">
                    <h3>{esc(c["footer_products"])}</h3>
                    <ul>{product_links}</ul>
                </div>
                <div class="footer-col">
                    <h3>{esc(c["footer_company"])}</h3>
                    <ul>{company_links}</ul>
                </div>
                <div class="footer-col">
                    <h3>{esc(c["footer_resources"])}</h3>
                    <ul>{resource_links}</ul>
                </div>
            </div>
            <div class="footer-bottom">
                <span>© 2026 NexWave Tech. {esc(c["footer_rights"])}</span>
                <span>{esc(c["footer_note"])} · <a href="mailto:{EMAIL}">{EMAIL}</a></span>
            </div>
        </div>
    </footer>'''


def floating_actions(lang):
    c = COMMON[lang]
    wa_href = wa_link(c["wa_default_msg"])
    return f'''<div class="floating-actions" id="floatingActions">
        <button class="fab fab-nexy" type="button" data-open-nexy aria-haspopup="dialog" aria-label="{esc(c["nexy_aria"])}">
            {svg_icon("sparkles")}<span class="fab-label">{esc(c["floating_nexy"])}</span>
        </button>
        <a class="fab fab-wa" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer" aria-label="{esc(c["wa_aria"])}">
            {svg_icon("message")}<span class="fab-label">{esc(c["floating_wa"])}</span>
        </a>
    </div>'''


def nexy_dialog(lang):
    n = NEYY[lang]
    c = COMMON[lang]
    wa_href = wa_link(c["wa_default_msg"])
    return f'''<dialog class="nexy-dialog" id="nexyDialog" aria-labelledby="nexyTitle" aria-describedby="nexySubtitle">
        <div class="nexy-shell">
            <div class="nexy-head">
                <div class="nexy-head-title">
                    <div class="nexy-avatar" aria-hidden="true">{svg_icon("sparkles")}</div>
                    <div>
                        <h2 id="nexyTitle">{esc(n["title"])}</h2>
                        <p id="nexySubtitle">{esc(n["subtitle"])}</p>
                    </div>
                </div>
                <button class="nexy-close" type="button" data-close-nexy aria-label="{esc(n["close"])}">{svg_icon("close")}</button>
            </div>
            <div class="nexy-body">
                <div class="nexy-chat-thread" id="nexyChatThread" role="log" aria-live="polite" aria-label="{esc(n["thread_label"])}"></div>
                <div class="nexy-quick-replies" id="nexyQuickReplies" aria-label="{esc(n["quick_label"])}"></div>
                <div class="quote-result-box" id="nexyResult" hidden>
                    <span class="result-badge">{esc(n["result_label"])}</span>
                    <div class="res-title" id="resTitle"></div>
                    <div class="res-note" id="resNote"></div>
                    <div class="res-grid">
                        <div class="res-item"><span class="res-label">{esc(n["result_price"])}</span><span class="res-val" id="resPrice"></span></div>
                        <div class="res-item"><span class="res-label">{esc(n["result_time"])}</span><span class="res-val" id="resTime"></span></div>
                        <div class="res-item"><span class="res-label">{esc(n["result_stack"])}</span><span class="res-val" id="resStack"></span></div>
                    </div>
                    <div class="res-features-wrap">
                        <span class="res-label">{esc(n["result_features"])}</span>
                        <ul class="res-features" id="resFeatures"></ul>
                    </div>
                </div>
                <div class="nexy-lead-box" id="nexyLeadBox" hidden>
                    <h3>{esc(n["lead_title"])}</h3>
                    <p>{esc(n["lead_text"])}</p>
                    <div class="nexy-lead-grid">
                        <div class="form-group">
                            <label for="leadName">{esc(n["lead_name"])}</label>
                            <input class="form-input" id="leadName" name="leadName" type="text" maxlength="120" autocomplete="name" placeholder="{esc(n["lead_name_ph"])}">
                        </div>
                        <div class="form-group">
                            <label for="leadWa">{esc(n["lead_wa"])}</label>
                            <input class="form-input" id="leadWa" name="leadWa" type="tel" maxlength="30" autocomplete="tel" placeholder="{esc(n["lead_wa_ph"])}">
                        </div>
                    </div>
                    <div class="form-group nexy-lead-email">
                        <label for="leadEmail">{esc(n["lead_email"])}</label>
                        <input class="form-input" id="leadEmail" name="leadEmail" type="email" maxlength="160" autocomplete="email" placeholder="{esc(n["lead_email_ph"])}">
                    </div>
                    <div class="form-honeypot" aria-hidden="true">
                        <label for="leadCompany">{esc(n["honeypot"])}</label>
                        <input id="leadCompany" name="leadCompany" type="text" tabindex="-1" autocomplete="off">
                    </div>
                    <div class="nexy-lead-status" id="nexyLeadStatus" role="status" aria-live="polite" hidden></div>
                    <div class="nexy-lead-actions">
                        <button class="btn btn-primary btn-sm" id="nexySendLead" type="button">{esc(n["lead_submit"])}</button>
                        <a class="btn btn-wa btn-sm" id="nexyWaBtn" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{svg_icon("message")}{esc(n["lead_wa_btn"])}</a>
                    </div>
                </div>
                <form class="nexy-form" id="nexyForm" novalidate>
                    <div class="nexy-input-row">
                        <textarea class="form-input" id="nexyPrompt" name="nexyPrompt" rows="1" maxlength="1600" placeholder="{esc(n["prompt_ph"])}" aria-label="{esc(n["prompt_ph"])}"></textarea>
                        <button class="btn btn-primary nexy-send-btn" id="nexySendBtn" type="submit">{esc(n["send"])}</button>
                    </div>
                </form>
                <div class="nexy-toolbar">
                    <button class="nexy-link-btn" id="nexyToggleLead" type="button">{esc(n["toggle_lead"])}</button>
                    <button class="nexy-link-btn" id="nexyReset" type="button">{esc(n["reset"])}</button>
                </div>
            </div>
        </div>
    </dialog>'''


def breadcrumb_html(lang, items):
    parts = []
    total = len(items)
    for i, (label, href) in enumerate(items):
        if i == total - 1:
            parts.append(f'<li><span aria-current="page">{esc(label)}</span></li>')
        elif href:
            parts.append(f'<li><a href="{esc(href)}">{esc(label)}</a></li>')
        else:
            parts.append(f"<li><span>{esc(label)}</span></li>")
    return (
        f'<nav aria-label="{esc(COMMON[lang]["breadcrumb_label"])}">'
        f'<ol class="breadcrumb">{"".join(parts)}</ol></nav>'
    )


def cta_band(lang):
    t = CTA[lang]
    home_href = "/" if lang == "en" else "/landing-id"
    return f'''<section class="section" aria-labelledby="ctaTitle">
        <div class="container">
            <div class="cta-band">
                <div>
                    <h2 id="ctaTitle">{esc(t["title"])}</h2>
                    <p>{esc(t["lead"])}</p>
                </div>
                <div class="cta-band-actions">
                    <a class="btn btn-light" href="{home_href}#contact">{esc(t["start"])}{svg_icon("arrowRight")}</a>
                    <button class="btn btn-on-blue" type="button" data-open-nexy aria-haspopup="dialog">{svg_icon("sparkles")}{esc(t["nexy"])}</button>
                </div>
            </div>
        </div>
    </section>'''


def page(
    lang,
    title,
    desc,
    path,
    body,
    *,
    home=False,
    en_href=None,
    id_href=None,
    alternates=None,
    jsonld_blocks=None,
    robots=None,
    canonical=True,
    og_type="website",
):
    if en_href is None:
        en_href = "/"
    if id_href is None:
        id_href = "/landing-id"
    head_html = head(
        lang,
        title,
        desc,
        path,
        alternates=alternates,
        og_type=og_type,
        jsonld_blocks=jsonld_blocks,
        robots=robots,
        canonical=canonical,
    )
    nav_html = navbar(lang, home, en_href, id_href)
    skip = NAV[lang]["skip"]
    return (
        "<!DOCTYPE html>\n"
        f'<html lang="{lang}">\n'
        "<head>\n    " + head_html + "\n</head>\n<body>\n"
        f'    <a class="skip-link" href="#mainContent">{esc(skip)}</a>\n'
        "    " + nav_html + "\n"
        '    <div class="nav-backdrop" id="navBackdrop" hidden></div>\n'
        '    <main id="mainContent">\n' + body + "\n    </main>\n"
        "    " + footer(lang) + "\n"
        "    " + floating_actions(lang) + "\n"
        "    " + nexy_dialog(lang) + "\n"
        "</body>\n</html>\n"
    )
