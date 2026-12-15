#!/usr/bin/env python3
"""Static site builder for NexWave Tech (EN + ID, services, case studies, legal, sitemap)."""

import json
import re
import sys
from datetime import date
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent
sys.path.insert(0, str(SCRIPTS))

from content_home import COMMON, EMAIL, HOME, NAV, NEYY, WA_NUMBER  # noqa: E402
from content_services import SERVICES, SERVICE_SLUGS  # noqa: E402
from content_cases import CASES  # noqa: E402
from content_legal import LEGAL  # noqa: E402
from render import (  # noqa: E402
    CTA,
    PRODUCT_ICON,
    SITE,
    abs_url,
    breadcrumb_html,
    cta_band,
    esc,
    page,
    svg_icon,
    wa_link,
)

HOME_PATH = {"en": "/", "id": "/landing-id"}
HOME_FILE = {"en": "index.html", "id": "landing-id.html"}
SERVICE_PREFIX = {"en": "services", "id": "layanan"}
CASE_PREFIX = {"en": "case-studies", "id": "studi-kasus"}
LEGAL_FILES = {
    "privacy": {"en": ("privacy.html", "/privacy"), "id": ("privasi.html", "/privasi")},
    "terms": {
        "en": ("terms.html", "/terms"),
        "id": ("syarat-ketentuan.html", "/syarat-ketentuan"),
    },
}
LEGAL_ALT = {
    "privacy": {"en": "/privacy", "id": "/privasi"},
    "terms": {"en": "/terms", "id": "/syarat-ketentuan"},
}
LASTMOD = date.today().isoformat()

CATEGORY_LABEL = {
    "en": {
        "ai": "AI & Automation",
        "enterprise": "Enterprise & WMS",
        "web": "Web & Mobile Apps",
    },
    "id": {
        "ai": "AI & Automasi",
        "enterprise": "Enterprise & WMS",
        "web": "Aplikasi Web & Mobile",
    },
}
CASE_LINKS = {
    "talkozy": {"en": "/case-studies/talkozy", "id": "/studi-kasus/talkozy"},
    "hematin-app": {"en": "/case-studies/hematin", "id": "/studi-kasus/hematin"},
}
PRODUCT_STR = {
    "en": {
        "case": "Read case study",
        "ribbon": "Flagship platform",
        "screenshot": "screenshot",
        "wa_demo": "Hello NexWave Tech, I am interested in a demo of {title}.",
        "wa_custom": "Hello NexWave Tech, I would like to discuss a custom project for my business.",
    },
    "id": {
        "case": "Baca studi kasus",
        "ribbon": "Platform unggulan",
        "screenshot": "tangkapan layar",
        "wa_demo": "Halo NexWave Tech, saya tertarik dan ingin meminta demo untuk {title}.",
        "wa_custom": "Halo NexWave Tech, saya ingin diskusi mengenai custom project untuk kebutuhan bisnis saya.",
    },
}
SERVICE_LABELS = {
    "en": {
        "included": "What's included",
        "approach": "How we deliver it",
        "deliverables": "Typical deliverables",
        "prices": "Starting points",
        "stack": "Typical stack",
        "work": "Relevant work",
        "home": "Home",
        "service_badge": "Service",
        "case_study": "Case study",
        "case_kicker": "Case Studies",
        "case_main": "Case study",
        "legal_badge": "Legal",
    },
    "id": {
        "included": "Yang termasuk",
        "approach": "Cara kami mengerjakan",
        "deliverables": "Hasil yang Anda dapatkan",
        "prices": "Acuan biaya",
        "stack": "Stack yang biasa dipakai",
        "work": "Pekerjaan terkait",
        "home": "Beranda",
        "service_badge": "Layanan",
        "case_study": "Studi kasus",
        "case_kicker": "Studi Kasus",
        "case_main": "Studi kasus",
        "legal_badge": "Legal",
    },
}

TECH_GROUPS = [
    (
        "frontend",
        [
            ("Next.js", "nextdotjs.svg"),
            ("React", "react.svg"),
            ("TypeScript", "typescript.svg"),
            ("Tailwind CSS", "tailwindcss.svg"),
            ("Flutter", "flutter.svg"),
        ],
    ),
    (
        "backend",
        [
            ("Node.js", "nodedotjs.svg"),
            ("Go", "go.svg"),
            (".NET", "dotnet.svg"),
            ("Laravel", "laravel.svg"),
            ("PostgreSQL", "postgresql.svg"),
            ("MySQL", "mysql.svg"),
            ("Microsoft SQL Server", "microsoftsqlserver.svg"),
            ("Supabase", "supabase.svg"),
            ("Firebase", "firebase.svg"),
        ],
    ),
    (
        "ai",
        [
            ("OpenAI", "openai.svg"),
            ("Anthropic", "anthropic.svg"),
            ("Power Automate", "powerautomate.svg"),
            ("Power Apps", "powerapps.svg"),
            ("SharePoint", "microsoftsharepoint.svg"),
        ],
    ),
]

WORK = {
    "talkozy": {
        "title": "Talkozy — AI Speaking Studio",
        "badge": {"en": "Live", "id": "Live"},
        "badge_class": "badge-live",
        "desc": {
            "en": "Live voice-based English practice product with per-sentence feedback, exam tracks, SRS vocabulary, and prepaid or monthly plans.",
            "id": "Produk latihan speaking bahasa Inggris dengan percakapan suara dua arah, koreksi per kalimat, jalur ujian, kosakata SRS, dan paket prabayar atau bulanan.",
        },
        "link": {"en": "/case-studies/talkozy", "id": "/studi-kasus/talkozy"},
        "label": {"en": "Read case study", "id": "Baca studi kasus"},
        "external": False,
    },
    "hematin": {
        "title": "Hematin — Family Finance App",
        "badge": {"en": "Live", "id": "Live"},
        "badge_class": "badge-live",
        "desc": {
            "en": "Live Android app for multi-wallet cashflow, 50/30/20 budgeting, receipt OCR to kitchen stock, and family cashbook sync.",
            "id": "Aplikasi Android live untuk kas multi-dompet, anggaran 50/30/20, OCR struk ke stok dapur, dan sinkronisasi kas keluarga.",
        },
        "link": {"en": "/case-studies/hematin", "id": "/studi-kasus/hematin"},
        "label": {"en": "Read case study", "id": "Baca studi kasus"},
        "external": False,
    },
    "nexwaveteam": {
        "title": "NexWaveTeam AI Agency OS",
        "badge": {"en": "Live", "id": "Live"},
        "badge_class": "badge-live",
        "desc": {
            "en": "Live AI agency operating system: CRM, delivery management, content studio, multi-agent pipelines, and client portal.",
            "id": "Sistem operasi agency AI yang live: CRM, manajemen delivery, content studio, multi-agent pipeline, dan portal klien.",
        },
        "link": {"en": "https://team.nexwave.tech", "id": "https://team.nexwave.tech"},
        "label": {"en": "Open live app", "id": "Buka aplikasi live"},
        "external": True,
    },
    "wms": {
        "title": "Enterprise WMS",
        "badge": {"en": "Ready", "id": "Siap"},
        "badge_class": "badge-ready",
        "desc": {
            "en": "Warehouse system with PO to GR, put away, FEFO picking, returns, cycle count, stock aging, mobile QR scanning, and ERP API.",
            "id": "Sistem gudang dengan PO ke GR, put away, picking FEFO, retur, cycle count, aging stok, scan QR mobile, dan ERP API.",
        },
        "link": {"en": "/#products", "id": "/landing-id#products"},
        "label": {"en": "See in catalog", "id": "Lihat di katalog"},
        "external": False,
    },
    "manufacture": {
        "title": "NexWave Manufacture Suite",
        "badge": {"en": "Ready", "id": "Siap"},
        "badge_class": "badge-ready",
        "desc": {
            "en": "Multi-tenant manufacturing suite: identity and roles, WHS stock opname with FEFO, PPIC planning, logistics, and offline-ready operator PWA.",
            "id": "Suite manufaktur multi-tenant: identitas dan peran, stock opname WHS dengan FEFO, perencanaan PPIC, logistik, dan PWA operator siap offline.",
        },
        "link": {"en": "/#products", "id": "/landing-id#products"},
        "label": {"en": "See in catalog", "id": "Lihat di katalog"},
        "external": False,
    },
}

STATUS_CONTENT = {
    "title": "Status Server Demo | NexWave Tech",
    "desc": "Status server demo sistem manufaktur (WHS, PPIC, Logistik) dan NexWaveTeam AI OS di luar jam operasional, beserta cara menjadwalkan live demo.",
    "badge": "Demo server · di luar jam operasional",
    "h1": "Server demo sedang berada di luar jam operasional",
    "lead": "Sistem NexWaveTeam AI OS dan Suite Produk Manufaktur (WHS, PPIC, Logistik) saat ini dalam jadwal pemeliharaan server demo lokal.",
    "hours_label": "Jam operasional server demo",
    "hours": "08.00 – 22.00 WIB",
    "items": [
        (
            "WMS & FEFO Stock Ledger",
            "Siap dites untuk manajemen stok pabrik dan batch.",
        ),
        (
            "12 Karyawan AI Digital",
            "Siap mengotomatisasi marketing dan copywriting Threads.",
        ),
        (
            "Custom Enterprise Dev",
            "Siap dikembangkan untuk kebutuhan kustom perusahaan dan UMKM.",
        ),
    ],
    "note": "Butuh demo di luar jam tersebut? Jadwalkan live demo lewat WhatsApp atau email.",
    "wa_label": "Jadwalkan Live Demo via WhatsApp",
    "wa_msg": "Halo NexWave Tech, saya ingin menjadwalkan live demo sistem untuk di luar jam operasional.",
    "home_label": "Kunjungi Website Utama",
}

MAINTENANCE_CONTENT = {
    "title": "Scheduled Maintenance | NexWave Tech",
    "desc": "The NexWave Tech website is undergoing scheduled maintenance. Reach our team by WhatsApp or email for project inquiries while we apply updates.",
    "badge": "Maintenance · Pemeliharaan",
    "h1": "We are performing scheduled maintenance",
    "lead": "The NexWave Tech website is temporarily unavailable while we apply updates. Please check back shortly. Website NexWave Tech sedang dalam pemeliharaan terjadwal dan akan segera kembali.",
    "panel_title": "Need to reach us in the meantime?",
    "items": [
        ("Project inquiries", "Message us on WhatsApp or email hello@nexwave.tech."),
        ("Existing projects", "Your usual project contact remains available."),
        ("Live demos", "Demo systems follow the demo server hours: 08.00–22.00 WIB."),
    ],
    "note": "We do not guarantee uninterrupted availability during maintenance windows.",
    "wa_label": "Chat on WhatsApp",
    "mail_label": "Email the team",
    "back_label": "Try the main site",
}


def write_file(rel, content):
    target = ROOT / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8", newline="\n")
    return target


def load_products():
    with open(ROOT / "data.json", encoding="utf-8") as handle:
        return json.load(handle).get("products", [])


def badge_class(badge):
    slug = re.sub(r"[^a-z0-9-]", "", str(badge or "").lower())
    return {
        "live": "badge-live",
        "ready": "badge-ready",
        "request": "badge-request",
    }.get(slug, "badge-soft")


def strip_html(value):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", str(value or ""))).strip()


# ---------- JSON-LD ----------


def org_ld():
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "NexWave Tech",
        "url": SITE,
        "logo": SITE + "/assets/logo.png",
        "image": SITE + "/assets/og-image.jpg",
        "description": "NexWave Tech is an Indonesian software house and SaaS studio building web and mobile apps, WMS/ERP systems, AI agents, and payment integrations.",
        "email": EMAIL,
        "areaServed": "ID",
        "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "sales",
            "email": EMAIL,
            "telephone": "+62-856-2453-8522",
            "availableLanguage": ["English", "Indonesian"],
        },
    }


def website_ld(lang):
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "NexWave Tech",
        "url": abs_url(HOME_PATH[lang]),
        "inLanguage": lang,
        "publisher": {"@type": "Organization", "name": "NexWave Tech", "url": SITE},
    }


def breadcrumb_ld(items):
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": i + 1,
                "name": name,
                "item": abs_url(path),
            }
            for i, (name, path) in enumerate(items)
        ],
    }


def faq_ld(lang):
    entries = []
    for question, answer in HOME[lang]["faq"]["items"]:
        entries.append(
            {
                "@type": "Question",
                "name": strip_html(question),
                "acceptedAnswer": {"@type": "Answer", "text": strip_html(answer)},
            }
        )
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": entries}


def service_ld(lang, slug):
    svc = SERVICES[lang][slug]
    return {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": svc["short"],
        "serviceType": svc["short"],
        "description": svc["meta_desc"],
        "url": abs_url(f"/{SERVICE_PREFIX[lang]}/{slug}"),
        "provider": {"@type": "Organization", "name": "NexWave Tech", "url": SITE},
        "areaServed": "ID",
    }


def app_ld(slug, lang):
    if slug == "talkozy":
        name, category, os_name, url = (
            "Talkozy — AI Speaking Studio",
            "EducationalApplication",
            "Web Browser",
            "https://talkozy.web.id",
        )
    else:
        name, category, os_name, url = (
            "Hematin — Family Finance App",
            "FinanceApplication",
            "Android",
            "https://hematin.biz.id",
        )
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": name,
        "applicationCategory": category,
        "operatingSystem": os_name,
        "url": url,
        "description": CASES[slug][lang]["meta_desc"],
        "publisher": {"@type": "Organization", "name": "NexWave Tech", "url": SITE},
    }


# ---------- Product rendering (static mirror of js/site.js) ----------


def render_showcase(products, lang):
    parts = []
    for p in products:
        if not p.get("showcase"):
            continue
        title = esc(p.get("title", ""))
        link = esc(p.get("link", "#"))
        desc = esc(
            p.get("description_id" if lang == "id" else "description")
            or p.get("description", "")
        )
        feats = (
            p.get("features_id" if lang == "id" else "features")
            or p.get("features")
            or []
        )
        badge = p.get("badge_id" if lang == "id" else "badge") or p.get("badge", "")
        button = p.get("buttonText_id" if lang == "id" else "buttonText") or p.get(
            "buttonText", ""
        )
        img = p.get("image", "")
        cat = CATEGORY_LABEL[lang].get(p.get("category"), "")
        case_href = CASE_LINKS.get(p.get("id"), {}).get(lang)
        features_html = "".join(
            f"<li>{svg_icon('check')}<span>{esc(f)}</span></li>" for f in feats
        )
        case_btn = ""
        if case_href:
            case_btn = f'<a class="btn btn-outline" href="{case_href}">{esc(PRODUCT_STR[lang]["case"])}{svg_icon("arrowRight")}</a>'
        parts.append(
            '<article class="showcase-card">'
            f'<a class="showcase-media" href="{link}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">'
            f'<img src="/{esc(img)}" width="900" height="642" alt="{title} — {esc(PRODUCT_STR[lang]["screenshot"])}" loading="lazy" decoding="async">'
            "</a>"
            '<div class="showcase-body">'
            '<div class="showcase-top">'
            f'<span class="badge badge-live"><span class="live-dot"></span>{esc(badge)}</span>'
            f'<span class="showcase-cat">{esc(cat)}</span>'
            "</div>"
            f"<h3>{title}</h3><p>{desc}</p>"
            f'<ul class="showcase-features">{features_html}</ul>'
            '<div class="showcase-actions">'
            f'<a class="btn btn-primary" href="{link}" target="_blank" rel="noopener noreferrer">{esc(button)}{svg_icon("external")}</a>'
            f"{case_btn}</div></div></article>"
        )
    return "\n".join(parts)


def render_product_grid(products, lang):
    parts = []
    for p in products:
        if p.get("showcase"):
            continue
        title_raw = p.get("title", "")
        title = esc(title_raw)
        badge = esc(
            p.get("badge_id" if lang == "id" else "badge") or p.get("badge", "")
        )
        desc = esc(
            p.get("description_id" if lang == "id" else "description")
            or p.get("description", "")
        )
        feats = (
            p.get("features_id" if lang == "id" else "features")
            or p.get("features")
            or []
        )
        button = p.get("buttonText_id" if lang == "id" else "buttonText") or p.get(
            "buttonText", ""
        )
        raw_link = str(p.get("link") or "")
        if raw_link.startswith("action:wa_product"):
            href = wa_link(PRODUCT_STR[lang]["wa_demo"].format(title=title_raw))
            external = True
        elif raw_link.startswith("action:wa"):
            href = wa_link(PRODUCT_STR[lang]["wa_custom"])
            external = True
        else:
            href = raw_link if raw_link and raw_link != "#" else "#"
            external = True
        is_request = str(p.get("badge", "")).lower() == "request"
        ribbon = ""
        if p.get("featured"):
            ribbon = f'<div class="p-ribbon"><span class="badge badge-request">{esc(PRODUCT_STR[lang]["ribbon"])}</span></div>'
        features_html = "".join(
            f"<li>{svg_icon('check')}<span>{esc(f)}</span></li>" for f in feats
        )
        icon_name = PRODUCT_ICON.get(p.get("icon"), "layers")
        btn_class = "btn-outline" if is_request else "btn-primary"
        attrs = ' target="_blank" rel="noopener noreferrer"' if external else ""
        parts.append(
            '<article class="product-card">'
            '<div class="product-card-top">'
            f'<div class="product-icon" aria-hidden="true">{svg_icon(icon_name)}</div>'
            f'<span class="product-badge badge {badge_class(p.get("badge"))}">{badge}</span>'
            "</div>"
            f"<h3>{title}</h3>"
            f'<div class="p-content-wrap"><p class="p-desc">{desc}</p><ul class="product-features">{features_html}</ul></div>'
            f"{ribbon}"
            f'<a href="{esc(href)}" class="btn {btn_class}"{attrs}>{esc(button)}</a>'
            "</article>"
        )
    return "\n".join(parts)


# ---------- Home page sections ----------


def home_hero(lang):
    h = HOME[lang]["hero"]
    home_href = HOME_PATH[lang]
    proof = "".join(
        f"<li>{svg_icon('check')}<span>{esc(item)}</span></li>" for item in h["proof"]
    )
    return f'''<section class="hero" id="home" aria-labelledby="heroTitle">
        <div class="container hero-grid">
            <div class="hero-copy">
                <span class="badge">{esc(h["badge"])}</span>
                <h1 id="heroTitle">{h["title_html"]}</h1>
                <p class="hero-lead">{esc(h["lead"])}</p>
                <div class="hero-actions">
                    <a class="btn btn-primary" href="{home_href}#contact">{esc(h["primary"])}{svg_icon("arrowRight")}</a>
                    <button class="btn btn-outline" type="button" data-open-nexy aria-haspopup="dialog">{svg_icon("sparkles")}{esc(h["secondary"])}</button>
                </div>
                <ul class="hero-proof">{proof}</ul>
            </div>
            <div class="hero-visual">
                <span class="hero-tag"><span class="live-dot"></span>{esc(h["tag"])}</span>
                <div class="shot shot-main">
                    <div class="shot-bar"><span class="shot-dots"><span></span><span></span><span></span></span><span class="shot-url">{esc(h["talkozy_url"])}</span></div>
                    <img src="/assets/portfolio/talkozy.webp" width="900" height="642" alt="{esc(h["talkozy_alt"])}" fetchpriority="high" decoding="async">
                </div>
                <div class="shot shot-secondary">
                    <div class="shot-bar"><span class="shot-dots"><span></span><span></span><span></span></span><span class="shot-url">{esc(h["hematin_url"])}</span></div>
                    <img src="/assets/portfolio/hematin.webp" width="900" height="642" alt="{esc(h["hematin_alt"])}" loading="lazy" decoding="async">
                </div>
            </div>
        </div>
    </section>'''


def home_products(lang, products):
    p = HOME[lang]["products"]
    filters = []
    for i, (cat, label) in enumerate(p["filters"]):
        active = " active" if i == 0 else ""
        pressed = "true" if i == 0 else "false"
        filters.append(
            f'<button class="filter-tab{active}" type="button" data-category="{esc(cat)}" aria-pressed="{pressed}">{esc(label)}</button>'
        )
    home_href = HOME_PATH[lang]
    wa_href = wa_link(PRODUCT_STR[lang]["wa_custom"])
    return f'''<section class="section" id="products" aria-labelledby="productsTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(p["badge"])}</span>
                <h2 id="productsTitle">{esc(p["title"])}</h2>
                <p>{esc(p["lead"])}</p>
            </div>
            <div class="showcase-grid" id="showcaseGrid">
{render_showcase(products, lang)}
            </div>
            <div class="subsection-head">
                <div>
                    <h3>{esc(p["more_title"])}</h3>
                    <p>{esc(p["more_lead"])}</p>
                </div>
            </div>
            <div class="filter-bar" id="filterBar" role="group" aria-label="{esc("Filter projects" if lang == "en" else "Filter proyek")}">
                {"".join(filters)}
            </div>
            <div class="products-grid" id="productsGrid">
{render_product_grid(products, lang)}
            </div>
            <p class="products-foot">{esc(p["more_note"])} <a class="text-link" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{esc(p["more_cta"])}{svg_icon("arrowRight")}</a></p>
        </div>
    </section>'''


def home_services(lang):
    s = HOME[lang]["services"]
    services = SERVICES[lang]
    groups_html = []
    for group in ("software", "saas"):
        g_title, g_lead = s["groups"][group]
        cards = []
        for slug in SERVICE_SLUGS:
            svc = services[slug]
            if svc["group"] != group:
                continue
            href = f"/{SERVICE_PREFIX[lang]}/{slug}"
            chips = "".join(
                f'<span class="chip">{esc(chip)}</span>' for chip in svc["chips"]
            )
            explore = "Explore service" if lang == "en" else "Lihat layanan"
            cards.append(
                '<article class="service-card">'
                f'<div class="service-icon" aria-hidden="true">{svg_icon(svc["icon"])}</div>'
                f"<h4>{esc(svc['short'])}</h4>"
                f"<p>{esc(svc['card_desc'])}</p>"
                f'<div class="service-chips">{chips}</div>'
                f'<a class="service-link" href="{href}">{explore}{svg_icon("arrowRight")}</a>'
                "</article>"
            )
        groups_html.append(
            '<div class="service-group">'
            f'<div class="service-group-head"><h3>{esc(g_title)}</h3><p>{esc(g_lead)}</p></div>'
            f'<div class="services-grid">{"".join(cards)}</div>'
            "</div>"
        )
    return f"""<section class="section section-soft" id="services" aria-labelledby="servicesTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(s["badge"])}</span>
                <h2 id="servicesTitle">{esc(s["title"])}</h2>
                <p>{esc(s["lead"])}</p>
            </div>
            {"".join(groups_html)}
        </div>
    </section>"""


def home_process(lang):
    p = HOME[lang]["process"]
    steps = []
    for i, (title, desc, label, deliverable) in enumerate(p["steps"], start=1):
        steps.append(
            '<article class="process-step">'
            f'<div class="process-step-top"><span class="step-num" aria-hidden="true">{i:02d}</span><h3>{esc(title)}</h3></div>'
            f"<p>{esc(desc)}</p>"
            f'<div class="step-deliverable"><strong>{esc(label)}</strong>{esc(deliverable)}</div>'
            "</article>"
        )
    return f"""<section class="section" id="process" aria-labelledby="processTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(p["badge"])}</span>
                <h2 id="processTitle">{esc(p["title"])}</h2>
                <p>{esc(p["lead"])}</p>
            </div>
            <div class="process-grid">{"".join(steps)}</div>
        </div>
    </section>"""


def home_pricing(lang):
    p = HOME[lang]["pricing"]
    home_href = HOME_PATH[lang]
    cards = []
    for title, amount, meta, desc, note in p["cards"]:
        cards.append(
            '<article class="price-card">'
            f"<h3>{esc(title)}</h3>"
            f'<div class="price-amount">{esc(amount)}</div>'
            f'<div class="price-meta">{svg_icon("clock")}{esc(meta)}</div>'
            f'<p class="price-desc">{esc(desc)}</p>'
            f'<p class="price-note">{esc(note)}</p>'
            "</article>"
        )
    return f'''<section class="section section-soft" id="pricing" aria-labelledby="pricingTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(p["badge"])}</span>
                <h2 id="pricingTitle">{esc(p["title"])}</h2>
                <p>{esc(p["lead"])}</p>
            </div>
            <div class="pricing-grid">{"".join(cards)}</div>
            <p class="pricing-foot">{esc(p["addons"])}</p>
            <p class="pricing-foot">{esc(p["foot"])}</p>
            <div class="pricing-actions">
                <button class="btn btn-primary" type="button" data-open-nexy aria-haspopup="dialog">{svg_icon("sparkles")}{esc(p["ask_nexy"])}</button>
                <a class="btn btn-outline" href="{home_href}#contact">{esc(p["request_quote"])}{svg_icon("arrowRight")}</a>
            </div>
        </div>
    </section>'''


def home_about(lang):
    a = HOME[lang]["about"]
    why_icons = ["target", "users", "shield"]
    cards = "".join(
        '<article class="why-card">'
        f'<div class="why-icon" aria-hidden="true">{svg_icon(why_icons[i])}</div>'
        f"<h3>{esc(title)}</h3><p>{esc(desc)}</p></article>"
        for i, (title, desc) in enumerate(a["cards"])
    )
    groups = []
    for key, items in TECH_GROUPS:
        label = a["stack_groups"][key]
        tech_items = "".join(
            f'<span class="tech-item"><img src="/assets/tech/{esc(file)}" width="18" height="18" alt="" loading="lazy">{esc(name)}</span>'
            for name, file in items
        )
        groups.append(
            f'<div class="tech-group"><h4 class="tech-label">{esc(label)}</h4><div class="tech-stack">{tech_items}</div></div>'
        )
    return f"""<section class="section" id="about" aria-labelledby="aboutTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(a["badge"])}</span>
                <h2 id="aboutTitle">{esc(a["title"])}</h2>
                <p>{esc(a["lead"])}</p>
            </div>
            <div class="why-grid">{cards}</div>
            <div class="tech-head">
                <h3>{esc(a["stack_title"])}</h3>
                <p>{esc(a["stack_lead"])}</p>
            </div>
            <div class="tech-groups">{"".join(groups)}</div>
        </div>
    </section>"""


def home_faq(lang):
    f = HOME[lang]["faq"]
    items = "".join(
        f'<details class="faq-item"><summary><span>{esc(q)}</span>{svg_icon("plus")}</summary><div class="faq-answer"><p>{answer}</p></div></details>'
        for q, answer in f["items"]
    )
    return f"""<section class="section section-soft" id="faq" aria-labelledby="faqTitle">
        <div class="container">
            <div class="section-header">
                <span class="badge">{esc(f["badge"])}</span>
                <h2 id="faqTitle">{esc(f["title"])}</h2>
                <p>{esc(f["lead"])}</p>
            </div>
            <div class="faq-list">{items}</div>
        </div>
    </section>"""


def home_contact(lang):
    c = HOME[lang]["contact"]
    common = COMMON[lang]
    wa_href = wa_link(common["wa_default_msg"])
    return f'''<section class="section" id="contact" aria-labelledby="contactTitle">
        <div class="container contact-grid">
            <div class="contact-info">
                <span class="badge">{esc(c["badge"])}</span>
                <h2 id="contactTitle">{esc(c["title"])}</h2>
                <p>{esc(c["lead"])}</p>
                <div class="contact-actions">
                    <a class="btn btn-wa" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{svg_icon("message")}{esc(common["wa_consult"])}</a>
                    <button class="btn btn-outline" type="button" data-open-nexy aria-haspopup="dialog">{svg_icon("sparkles")}{esc(c["nexy_btn"])}</button>
                </div>
                <ul class="contact-methods">
                    <li>{svg_icon("mail")}<a href="mailto:{EMAIL}">{EMAIL}</a></li>
                    <li>{svg_icon("message")}<a href="{esc(wa_link(common["wa_default_msg"]))}" target="_blank" rel="noopener noreferrer">+62 856-2453-8522</a></li>
                    <li>{svg_icon("mapPin")}<span>{esc(c["location_value"])}</span></li>
                </ul>
            </div>
            <div class="contact-form-card">
                <h3>{esc(c["form_title"])}</h3>
                <p>{esc(c["form_lead"])}</p>
                <form class="contact-form" id="contactForm" novalidate>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="contactName">{esc(c["name_label"])}</label>
                            <input class="form-input" id="contactName" name="name" type="text" maxlength="120" autocomplete="name" placeholder="{esc(c["name_ph"])}" required>
                        </div>
                        <div class="form-group">
                            <label for="contactEmail">{esc(c["email_label_form"])}</label>
                            <input class="form-input" id="contactEmail" name="email" type="email" maxlength="160" autocomplete="email" placeholder="{esc(c["email_ph"])}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="contactWa">{esc(c["wa_label_form"])}</label>
                        <input class="form-input" id="contactWa" name="whatsapp" type="tel" maxlength="30" autocomplete="tel" placeholder="{esc(c["wa_ph"])}">
                    </div>
                    <div class="form-group">
                        <label for="contactNotes">{esc(c["notes_label"])}</label>
                        <textarea class="form-input" id="contactNotes" name="notes" rows="4" maxlength="1000" placeholder="{esc(c["notes_ph"])}" required></textarea>
                    </div>
                    <div class="form-honeypot" aria-hidden="true">
                        <label for="contactCompany">{esc(c["honeypot"])}</label>
                        <input id="contactCompany" name="company" type="text" tabindex="-1" autocomplete="off">
                    </div>
                    <p class="form-consent">{c["consent_html"]}</p>
                    <button class="btn btn-primary btn-block" type="submit">{esc(c["submit"])}{svg_icon("send")}</button>
                    <div class="form-status" id="contactStatus" role="status" aria-live="polite" hidden></div>
                </form>
                <p class="form-footnote">{esc(c["footnote"])}</p>
            </div>
        </div>
    </section>'''


def build_home(lang, products):
    h = HOME[lang]
    home_path = HOME_PATH[lang]
    body = "\n".join(
        [
            home_hero(lang),
            home_products(lang, products),
            home_services(lang),
            home_process(lang),
            home_pricing(lang),
            home_about(lang),
            home_faq(lang),
            home_contact(lang),
        ]
    )
    alternates = [("en", "/"), ("id", "/landing-id"), ("x-default", "/")]
    jsonld = [
        org_ld(),
        website_ld(lang),
        breadcrumb_ld([("Home" if lang == "en" else "Beranda", home_path)]),
        faq_ld(lang),
    ]
    html_text = page(
        lang,
        h["meta_title"],
        h["meta_desc"],
        home_path,
        body,
        home=True,
        en_href="/",
        id_href="/landing-id",
        alternates=alternates,
        jsonld_blocks=jsonld,
    )
    write_file(HOME_FILE[lang], html_text)


# ---------- Service pages ----------


def work_card_html(key, lang):
    w = WORK[key]
    href = w["link"][lang]
    external = w["external"]
    attrs = ' target="_blank" rel="noopener noreferrer"' if external else ""
    icon = svg_icon("external") if external else svg_icon("arrowRight")
    dot = '<span class="live-dot"></span>' if w["badge_class"] == "badge-live" else ""
    return (
        '<article class="proof-card">'
        f'<div class="proof-head"><h3>{esc(w["title"])}</h3>'
        f'<span class="badge {w["badge_class"]}">{dot}{esc(w["badge"][lang])}</span></div>'
        f'<p class="proof-note">{esc(w["desc"][lang])}</p>'
        f'<a class="proof-link" href="{esc(href)}"{attrs}>{esc(w["label"][lang])}{icon}</a>'
        "</article>"
    )


def build_service(lang, slug):
    svc = SERVICES[lang][slug]
    labels = SERVICE_LABELS[lang]
    home_href = HOME_PATH[lang]
    path = f"/{SERVICE_PREFIX[lang]}/{slug}"
    en_path = f"/services/{slug}"
    id_path = f"/layanan/{slug}"
    wa_href = wa_link(COMMON[lang]["wa_demo_msg"])

    included = "".join(
        f'<div class="included-item">{svg_icon("check")}<div><h3>{esc(title)}</h3><p>{esc(desc)}</p></div></div>'
        for title, desc in svc["included"]
    )
    deliverables = "".join(
        f"<li>{svg_icon('check')}<span>{esc(item)}</span></li>"
        for item in svc["deliverables"]
    )
    price_rows = []
    for label, price, duration in svc["prices"]:
        duration_html = (
            f'<span class="price-duration">{esc(duration)}</span>' if duration else ""
        )
        price_rows.append(
            f'<li><div class="price-line"><strong>{esc(label)}</strong><span>{esc(price)}</span></div>{duration_html}</li>'
        )
    stack_chips = "".join(
        f'<span class="chip">{esc(item)}</span>' for item in svc["stack"]
    )
    work_cards = "".join(work_card_html(key, lang) for key in svc["work"])

    body = f'''<section class="page-hero">
        <div class="container">
            {breadcrumb_html(lang, [(labels["home"], home_href), (svc["short"], None)])}
            <h1>{esc(svc["h1"])}</h1>
            <p class="page-lead">{esc(svc["lead"])}</p>
            <div class="page-actions">
                <a class="btn btn-primary" href="{home_href}#contact">{esc(CTA[lang]["start"])}{svg_icon("arrowRight")}</a>
                <a class="btn btn-wa" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{svg_icon("message")}{esc(COMMON[lang]["wa_consult"])}</a>
            </div>
        </div>
    </section>
    <section class="detail-section" aria-labelledby="includedTitle">
        <div class="container">
            <h2 class="detail-heading" id="includedTitle">{esc(labels["included"])}</h2>
            <p class="detail-sub">{esc(svc["card_desc"])}</p>
            <div class="included-grid">{included}</div>
        </div>
    </section>
    <section class="detail-section section-soft" aria-labelledby="approachTitle">
        <div class="container detail-columns">
            <div class="panel">
                <h2 id="approachTitle">{esc(labels["approach"])}</h2>
                <p>{esc(svc["approach"])}</p>
                <h3>{esc(labels["deliverables"])}</h3>
                <ul class="panel-list">{deliverables}</ul>
            </div>
            <div class="detail-side">
                <div class="panel">
                    <h2>{esc(labels["prices"])}</h2>
                    <ul class="price-list">{"".join(price_rows)}</ul>
                    <p class="panel-note">{esc(svc["price_note"])}</p>
                </div>
                <div class="panel">
                    <h2>{esc(labels["stack"])}</h2>
                    <div class="chip-list">{stack_chips}</div>
                </div>
            </div>
        </div>
    </section>
    <section class="detail-section" aria-labelledby="workTitle">
        <div class="container">
            <h2 class="detail-heading" id="workTitle">{esc(labels["work"])}</h2>
            <div class="proof-grid">{work_cards}</div>
        </div>
    </section>
    {cta_band(lang)}'''

    alternates = [("en", en_path), ("id", id_path), ("x-default", en_path)]
    jsonld = [
        breadcrumb_ld([(labels["home"], home_href), (svc["short"], path)]),
        service_ld(lang, slug),
    ]
    out_name = f"{SERVICE_PREFIX[lang]}/{slug}.html"
    write_file(
        out_name,
        page(
            lang,
            svc["meta_title"],
            svc["meta_desc"],
            path,
            body,
            home=False,
            en_href=en_path,
            id_href=id_path,
            alternates=alternates,
            jsonld_blocks=jsonld,
        ),
    )


# ---------- Case study pages ----------


def build_case(lang, slug):
    case = CASES[slug][lang]
    labels = SERVICE_LABELS[lang]
    home_href = HOME_PATH[lang]
    path = f"/{CASE_PREFIX[lang]}/{slug}"
    en_path = f"/case-studies/{slug}"
    id_path = f"/studi-kasus/{slug}"
    live_url = CASES[slug]["link"]
    image = CASES[slug]["image"]
    live_label = (
        ("Open Talkozy" if slug == "talkozy" else "Open Hematin")
        if lang == "en"
        else ("Buka Talkozy" if slug == "talkozy" else "Buka Hematin")
    )

    meta_html = "".join(
        f'<div class="meta-item"><span class="meta-label">{esc(label)}</span><span class="meta-value">{value}</span></div>'
        for label, value in case["meta"]
    )
    overview_ps = "".join(f"<p>{esc(p)}</p>" for p in case["overview"]["paragraphs"])
    built_items = "".join(
        f"<li>{svg_icon('check')}<span><strong>{esc(strong)}.</strong> {esc(text)}</span></li>"
        for strong, text in case["built"]["bullets"]
    )
    inside_items = "".join(
        f"<h3>{esc(title)}</h3><p>{esc(desc)}</p>"
        for title, desc in case["inside"]["items"]
    )
    lesson_items = "".join(
        f"<li>{svg_icon('check')}<span><strong>{esc(strong)}.</strong> {esc(text)}</span></li>"
        for strong, text in case["lessons"]["bullets"]
    )
    facts = "".join(
        f"<li><span>{esc(label)}</span><strong>{value}</strong></li>"
        for label, value in case["facts"]
    )
    plans = "".join(
        f"<li><strong>{esc(label)}</strong>{esc(text)}</li>"
        for label, text in case["plans"]
    )
    tech_ps = "".join(f"<p>{esc(p)}</p>" for p in case["tech_paragraphs"])

    body = f'''<section class="page-hero">
        <div class="container">
            {breadcrumb_html(lang, [(labels["home"], home_href), (case["h1"].split(":")[0], None)])}
            <span class="badge">{esc(case["badge"])}</span>
            <h1>{esc(case["h1"])}</h1>
            <p class="page-lead">{esc(case["lead"])}</p>
            <div class="page-actions">
                <a class="btn btn-primary" href="{esc(live_url)}" target="_blank" rel="noopener noreferrer">{esc(live_label)}{svg_icon("external")}</a>
                <a class="btn btn-outline" href="{home_href}#contact">{esc(CTA[lang]["start"])}{svg_icon("arrowRight")}</a>
            </div>
            <div class="case-meta">{meta_html}</div>
        </div>
    </section>
    <section class="detail-section" aria-label="{esc(labels["case_main"])}">
        <div class="container">
            <figure class="case-shot">
                <img src="/{esc(image)}" width="900" height="642" alt="{esc(case["screenshot_alt"])}" loading="lazy" decoding="async">
                <figcaption>{esc(case["screenshot_caption"])}</figcaption>
            </figure>
        </div>
    </section>
    <section class="detail-section section-soft">
        <div class="container case-grid">
            <div class="prose">
                <h2>{esc(case["overview"]["title"])}</h2>
                {overview_ps}
                <h2>{esc(case["built"]["title"])}</h2>
                <ul class="bullets">{built_items}</ul>
                <h2>{esc(case["inside"]["title"])}</h2>
                {inside_items}
                <h2>{esc(case["lessons"]["title"])}</h2>
                <ul class="bullets">{lesson_items}</ul>
            </div>
            <aside class="case-side">
                <div class="panel">
                    <h2>{esc(case["facts_title"])}</h2>
                    <ul class="fact-list">{facts}</ul>
                </div>
                <div class="panel">
                    <h2>{esc(case["plans_title"])}</h2>
                    <ul class="plan-list">{plans}</ul>
                    <p class="panel-note">{esc(case["plans_note"])}</p>
                </div>
                <div class="panel">
                    <h2>{esc(case["tech_title"])}</h2>
                    {tech_ps}
                </div>
            </aside>
        </div>
    </section>
    {cta_band(lang)}'''

    alternates = [("en", en_path), ("id", id_path), ("x-default", en_path)]
    jsonld = [
        breadcrumb_ld([(labels["home"], home_href), (case["h1"].split(":")[0], path)]),
        app_ld(slug, lang),
    ]
    write_file(
        f"{CASE_PREFIX[lang]}/{slug}.html",
        page(
            lang,
            case["meta_title"],
            case["meta_desc"],
            path,
            body,
            home=False,
            en_href=en_path,
            id_href=id_path,
            alternates=alternates,
            jsonld_blocks=jsonld,
            og_type="article",
        ),
    )


# ---------- Legal pages ----------


def build_legal(lang, key):
    legal = LEGAL[key][lang]
    labels = SERVICE_LABELS[lang]
    home_href = HOME_PATH[lang]
    out_name, path = LEGAL_FILES[key][lang]
    en_path = LEGAL_ALT[key]["en"]
    id_path = LEGAL_ALT[key]["id"]

    sections = []
    for heading, blocks in legal["sections"]:
        section_html = [f"<h2>{esc(heading)}</h2>"]
        for kind, content in blocks:
            if kind == "p":
                section_html.append(f"<p>{content}</p>")
            elif kind == "ul":
                section_html.append(
                    "<ul>" + "".join(f"<li>{item}</li>" for item in content) + "</ul>"
                )
        sections.append("".join(section_html))

    body = f"""<section class="page-hero">
        <div class="container">
            {breadcrumb_html(lang, [(labels["home"], home_href), (legal["h1"], None)])}
            <span class="badge">{esc(legal["badge"])}</span>
            <h1>{esc(legal["h1"])}</h1>
            <p class="page-lead">{esc(legal["lead"])}</p>
        </div>
    </section>
    <section class="detail-section">
        <div class="container">
            <div class="legal-wrap">
                <div class="legal-updated">{svg_icon("clock")}<span>{esc(legal["updated_label"])}: {esc(legal["updated"])}</span></div>
                {"".join(sections)}
            </div>
        </div>
    </section>"""

    alternates = [("en", en_path), ("id", id_path), ("x-default", en_path)]
    write_file(
        out_name,
        page(
            lang,
            legal["meta_title"],
            legal["meta_desc"],
            path,
            body,
            home=False,
            en_href=en_path,
            id_href=id_path,
            alternates=alternates,
            jsonld_blocks=[
                breadcrumb_ld([(labels["home"], home_href), (legal["h1"], path)])
            ],
        ),
    )


# ---------- 404, status, robots, sitemap ----------


def build_404():
    body = """<section class="error-page">
        <div class="container">
            <div class="error-code" aria-hidden="true">404</div>
            <h1>Page not found</h1>
            <p>Halaman yang Anda cari tidak ditemukan atau sudah dipindahkan. The page you are looking for does not exist or has moved.</p>
            <div class="error-actions">
                <a class="btn btn-primary" href="/">Back to Home (EN)</a>
                <a class="btn btn-outline" href="/landing-id">Beranda (ID)</a>
                <a class="btn btn-outline" href="/#contact">Contact / Kontak</a>
            </div>
        </div>
    </section>"""
    write_file(
        "404.html",
        page(
            "en",
            "Page not found | NexWave Tech",
            "The page you are looking for on nexwave.tech could not be found or has moved. Return to the homepage or contact the NexWave Tech team.",
            "/404",
            body,
            home=False,
            en_href="/",
            id_href="/landing-id",
            robots="noindex, follow",
            canonical=False,
        ),
    )


def build_status():
    s = STATUS_CONTENT
    rows = "".join(
        f"<li>{svg_icon('check')}<span><strong>{esc(title)}</strong><br>{esc(desc)}</span></li>"
        for title, desc in s["items"]
    )
    wa_href = wa_link(s["wa_msg"])
    body = f'''<section class="error-page">
        <div class="container">
            <span class="badge badge-request">{esc(s["badge"])}</span>
            <h1>{esc(s["h1"])}</h1>
            <p>{esc(s["lead"])}</p>
            <div class="panel status-card">
                <div class="status-head">
                    <span class="status-label">{esc(s["hours_label"])}</span>
                    <span class="badge badge-live">{esc(s["hours"])}</span>
                </div>
                <ul class="status-list">{rows}</ul>
                <p class="panel-note">{esc(s["note"])}</p>
            </div>
            <div class="error-actions">
                <a class="btn btn-wa" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{svg_icon("message")}{esc(s["wa_label"])}</a>
                <a class="btn btn-outline" href="mailto:{EMAIL}">{svg_icon("mail")}{EMAIL}</a>
                <a class="btn btn-outline" href="/landing-id">{esc(s["home_label"])}{svg_icon("arrowRight")}</a>
            </div>
        </div>
    </section>'''
    write_file(
        "status.html",
        page(
            "id",
            s["title"],
            s["desc"],
            "/status",
            body,
            home=False,
            en_href="/",
            id_href="/landing-id",
            robots="noindex, nofollow",
            canonical=False,
        ),
    )


def build_maintenance():
    m = MAINTENANCE_CONTENT
    rows = "".join(
        f"<li>{svg_icon('check')}<span><strong>{esc(title)}</strong><br>{esc(desc)}</span></li>"
        for title, desc in m["items"]
    )
    wa_href = wa_link(COMMON["id"]["wa_default_msg"])
    body = f'''<section class="error-page">
        <div class="container">
            <span class="badge badge-request">{esc(m["badge"])}</span>
            <h1>{esc(m["h1"])}</h1>
            <p>{esc(m["lead"])}</p>
            <div class="panel status-card">
                <div class="status-head">
                    <span class="status-label">{esc(m["panel_title"])}</span>
                    <span class="badge">NexWave Tech</span>
                </div>
                <ul class="status-list">{rows}</ul>
                <p class="panel-note">{esc(m["note"])}</p>
            </div>
            <div class="error-actions">
                <a class="btn btn-wa" href="{esc(wa_href)}" target="_blank" rel="noopener noreferrer">{svg_icon("message")}{esc(m["wa_label"])}</a>
                <a class="btn btn-outline" href="mailto:{EMAIL}">{svg_icon("mail")}{esc(m["mail_label"])}</a>
                <a class="btn btn-outline" href="/">{esc(m["back_label"])}{svg_icon("arrowRight")}</a>
            </div>
        </div>
    </section>'''
    write_file(
        "maintenance.html",
        page(
            "en",
            m["title"],
            m["desc"],
            "/maintenance",
            body,
            home=False,
            en_href="/",
            id_href="/landing-id",
            robots="noindex, nofollow",
            canonical=False,
        ),
    )


def build_sitemap():
    logical = [("/", "/landing-id", "1.0", "weekly")]
    for slug in SERVICE_SLUGS:
        logical.append((f"/services/{slug}", f"/layanan/{slug}", "0.8", "monthly"))
    for slug in CASES:
        logical.append(
            (f"/case-studies/{slug}", f"/studi-kasus/{slug}", "0.7", "monthly")
        )
    logical.append(("/privacy", "/privasi", "0.3", "yearly"))
    logical.append(("/terms", "/syarat-ketentuan", "0.3", "yearly"))

    entries = []
    for en_path, id_path, priority, freq in logical:
        en_url, id_url = abs_url(en_path), abs_url(id_path)
        for loc in (en_url, id_url):
            entries.append(
                "  <url>\n"
                f"    <loc>{loc}</loc>\n"
                f'    <xhtml:link rel="alternate" hreflang="en" href="{en_url}"/>\n'
                f'    <xhtml:link rel="alternate" hreflang="id" href="{id_url}"/>\n'
                f'    <xhtml:link rel="alternate" hreflang="x-default" href="{en_url}"/>\n'
                f"    <lastmod>{LASTMOD}</lastmod>\n"
                f"    <changefreq>{freq}</changefreq>\n"
                f"    <priority>{priority}</priority>\n"
                "  </url>"
            )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(entries)
        + "\n</urlset>\n"
    )
    write_file("sitemap.xml", xml)


def build_robots():
    write_file(
        "robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n"
    )


def main():
    products = load_products()
    for lang in ("en", "id"):
        build_home(lang, products)
    for lang in ("en", "id"):
        for slug in SERVICE_SLUGS:
            build_service(lang, slug)
    for lang in ("en", "id"):
        for slug in CASES:
            build_case(lang, slug)
    for key in ("privacy", "terms"):
        for lang in ("en", "id"):
            build_legal(lang, key)
    build_404()
    build_status()
    build_maintenance()
    build_sitemap()
    build_robots()

    total = 2 + len(SERVICE_SLUGS) * 2 + len(CASES) * 2 + 4 + 1 + 2
    print(
        f"Built {total} HTML pages plus sitemap.xml and robots.txt (lastmod {LASTMOD})."
    )


if __name__ == "__main__":
    main()
