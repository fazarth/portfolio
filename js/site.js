/* ============================================
   NexWave Tech — Shared site script
   Handles nav, portfolio rendering, Nexy dialog, contact form.
   ============================================ */
(function () {
    'use strict';

    var LANG = document.documentElement.lang === 'id' ? 'id' : 'en';
    var API_BASE = 'https://quote.nexwave-tech.my.id';
    var _WA_PARTS = [54, 50, 56, 53, 54, 50, 52, 53, 51, 56, 53, 50, 50];
    function getSecurePhone() {
        return _WA_PARTS.map(function (c) { return String.fromCharCode(c); }).join('');
    }

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var PHONE_RE = /^\+?[0-9][0-9\s\-().]{6,19}$/;
    function isValidPhone(value) {
        var digits = String(value || '').replace(/\D/g, '');
        return digits.length >= 8 && digits.length <= 15 && PHONE_RE.test(value);
    }

    var ICONS = {
        check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
        arrowRight: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
        external: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
        mic: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/></svg>',
        wallet: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 11h-6a2 2 0 0 0 0 4h6z"/></svg>',
        users: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        box: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3.3 8.3 8.7 4.9 8.7-4.9"/><path d="M12 22V13"/></svg>',
        factory: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg>',
        pos: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
        lms: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
        sliders: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/></svg>',
        layers: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>'
    };

    var CATEGORY_LABEL = {
        en: { ai: 'AI & Automation', enterprise: 'Enterprise & WMS', web: 'Web & Mobile Apps' },
        id: { ai: 'AI & Automasi', enterprise: 'Enterprise & WMS', web: 'Aplikasi Web & Mobile' }
    };

    var CASE_LINKS = {
        talkozy: { en: '/case-studies/talkozy', id: '/studi-kasus/talkozy' },
        'hematin-app': { en: '/case-studies/hematin', id: '/studi-kasus/hematin' }
    };

    var STR = {
        en: {
            productsError: 'Portfolio data could not be loaded right now. You can still visit Talkozy and Hematin directly.',
            productsEmpty: 'No projects in this category yet.',
            ribbon: 'Flagship platform',
            caseStudy: 'Read case study',
            viewAll: 'View All Projects',
            viewLess: 'Show Fewer Projects',
            screenshot: 'screenshot',
            waDemo: function (title) { return 'Hello NexWave Tech, I am interested in a demo of ' + title + '.'; },
            waCustom: 'Hello NexWave Tech, I would like to discuss a custom project for my business.',
            nexy: {
                welcome: 'Hi! I am Nexy from NexWave Tech. Ask about our services, portfolio, or pricing — or describe your project to get an initial estimate.',
                starters: ['Build an AI Chatbot', 'Need WMS / ERP', 'Ask pricing & timeline'],
                typing: 'Nexy is typing…',
                sendLabel: 'Send',
                inputPlaceholder: 'Ask about chatbots, WMS/ERP, timeline, or describe your project…',
                errorTimeout: 'Nexy took too long to answer. Please try again, leave your contact, or chat with our team on WhatsApp.',
                errorRate: 'Too many messages in a short time. Please wait a minute and try again.',
                errorGeneric: 'The assistant is temporarily unavailable. You can leave your contact below or chat with our team on WhatsApp.',
                errorEmpty: 'Please type a message first.',
                leadRequired: 'Please enter your WhatsApp number or email.',
                leadBadEmail: 'That email address looks incomplete.',
                leadBadPhone: 'Please enter a valid WhatsApp number (e.g. 0812…).',
                leadSending: 'Sending…',
                leadOk: 'Thank you! Your summary has been sent to the NexWave Tech team.',
                leadError: 'Could not send your contact right now. Please use the WhatsApp button.',
                waSummaryHeader: 'Hello NexWave Tech! I just consulted with Nexy on your website:',
                waSummaryNeed: 'Need',
                waSummaryEstimate: 'Solution',
                waSummaryPrice: 'Estimate',
                waSummaryTime: 'Timeline',
                waSummaryStack: 'Stack'
            },
            form: {
                required: 'Please fill in your name and a short message.',
                contactRequired: 'Please add an email address or WhatsApp number so we can reply.',
                badEmail: 'That email address looks incomplete.',
                badPhone: 'Please enter a valid WhatsApp number (e.g. 0812…).',
                sending: 'Sending…',
                ok: 'Thank you! Your message has been sent. We will reply via email or WhatsApp.',
                error: 'Could not send your message right now. Please try WhatsApp or email instead.'
            }
        },
        id: {
            productsError: 'Data portofolio gagal dimuat saat ini. Anda tetap bisa membuka Talkozy dan Hematin langsung.',
            productsEmpty: 'Belum ada proyek di kategori ini.',
            ribbon: 'Platform unggulan',
            caseStudy: 'Baca studi kasus',
            viewAll: 'Lihat Semua Project',
            viewLess: 'Tampilkan Lebih Sedikit',
            screenshot: 'tangkapan layar',
            waDemo: function (title) { return 'Halo NexWave Tech, saya tertarik dan ingin meminta demo untuk ' + title + '.'; },
            waCustom: 'Halo NexWave Tech, saya ingin diskusi mengenai custom project untuk kebutuhan bisnis saya.',
            nexy: {
                welcome: 'Halo! Saya Nexy dari NexWave Tech. Tanya layanan, portofolio, atau estimasi biaya — atau ceritakan kebutuhanmu untuk estimasi awal.',
                starters: ['Bikin AI Chatbot', 'Butuh WMS / ERP', 'Tanya harga & proses'],
                typing: 'Nexy sedang mengetik…',
                sendLabel: 'Kirim',
                inputPlaceholder: 'Tanya soal chatbot, WMS/ERP, estimasi biaya, atau ceritakan kebutuhanmu…',
                errorTimeout: 'Nexy terlalu lama menjawab. Coba lagi, tinggalkan kontak, atau chat tim kami lewat WhatsApp.',
                errorRate: 'Terlalu banyak pesan dalam waktu singkat. Tunggu satu menit lalu coba lagi.',
                errorGeneric: 'Asisten sedang tidak tersedia. Anda bisa meninggalkan kontak di bawah atau langsung chat WhatsApp tim kami.',
                errorEmpty: 'Tulis pesan terlebih dahulu.',
                leadRequired: 'Mohon isi nomor WhatsApp atau email.',
                leadBadEmail: 'Alamat email terlihat belum lengkap.',
                leadBadPhone: 'Nomor WhatsApp tidak valid (contoh: 0812…).',
                leadSending: 'Mengirim…',
                leadOk: 'Terima kasih! Ringkasan kebutuhanmu sudah masuk ke Tim NexWave Tech.',
                leadError: 'Gagal mengirim kontak saat ini. Silakan gunakan tombol WhatsApp.',
                waSummaryHeader: 'Halo NexWave Tech! Saya baru konsultasi dengan Nexy di website:',
                waSummaryNeed: 'Kebutuhan',
                waSummaryEstimate: 'Solusi',
                waSummaryPrice: 'Estimasi',
                waSummaryTime: 'Timeline',
                waSummaryStack: 'Stack'
            },
            form: {
                required: 'Mohon isi nama dan pesan singkat Anda.',
                contactRequired: 'Mohon tambahkan email atau nomor WhatsApp agar kami bisa membalas.',
                badEmail: 'Alamat email terlihat belum lengkap.',
                badPhone: 'Nomor WhatsApp tidak valid (contoh: 0812…).',
                sending: 'Mengirim…',
                ok: 'Terima kasih! Pesan Anda sudah terkirim. Kami akan membalas lewat email atau WhatsApp.',
                error: 'Gagal mengirim pesan saat ini. Silakan hubungi lewat WhatsApp atau email.'
            }
        }
    }[LANG];

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    function escapeHtml(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function safeUrl(value) {
        var raw = String(value === null || value === undefined ? '' : value).trim();
        if (!raw || raw === '#' || raw.indexOf('action:') === 0) return '#';
        try {
            var url = new URL(raw, window.location.origin);
            if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
        } catch (err) { /* invalid URL */ }
        return '#';
    }

    function waLink(text) {
        return 'https://wa.me/' + getSecurePhone() + (text ? '?text=' + encodeURIComponent(text) : '');
    }

    function defaultWaMsg() {
        return LANG === 'id'
            ? 'Halo NexWave Tech, saya ingin konsultasi gratis mengenai kebutuhan software atau AI untuk bisnis saya.'
            : 'Hello NexWave Tech, I would like a free consultation about a software or AI project for my business.';
    }

    function initSecureWa() {
        document.addEventListener('click', function (e) {
            var link = e.target && e.target.closest ? e.target.closest('a[data-wa]') : null;
            if (!link) return;
            e.preventDefault();
            var msg = link.getAttribute('data-wa-msg') || defaultWaMsg();
            window.open(waLink(msg), '_blank', 'noopener,noreferrer');
        });
    }

    function fetchWithTimeout(url, options, timeoutMs) {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, timeoutMs || 30000);
        var opts = Object.assign({}, options || {}, { signal: controller.signal });
        return fetch(url, opts).finally(function () { clearTimeout(timer); });
    }

    function readJson(response) {
        return response.json().catch(function () { return null; });
    }

    /* ========== Navbar ========== */
    function initNav() {
        var navbar = $('#navbar');
        if (navbar) {
            var onScroll = function () {
                navbar.classList.toggle('scrolled', window.scrollY > 8);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }

        var toggle = $('#navToggle');
        var links = $('#navLinks');
        var backdrop = $('#navBackdrop');
        if (!toggle || !links) return;

        var main = $('#mainContent');
        var footer = $('#siteFooter');
        var launcher = $('#floatingActions');
        var lastFocus = null;

        function focusables() {
            var items = $all('a[href], button:not([disabled])', links);
            items.unshift(toggle);
            return items;
        }

        function isOpen() { return links.classList.contains('open'); }

        function openMenu() {
            lastFocus = document.activeElement;
            links.classList.add('open');
            toggle.setAttribute('aria-expanded', 'true');
            if (backdrop) backdrop.hidden = false;
            if (backdrop) requestAnimationFrame(function () { backdrop.classList.add('open'); });
            document.body.classList.add('nav-open');
            [main, footer, launcher].forEach(function (el) { if (el) el.inert = true; });
            var first = $('a[href]', links);
            if (first) first.focus();
        }

        function closeMenu(restoreFocus) {
            if (!isOpen()) return;
            links.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
            if (backdrop) {
                backdrop.classList.remove('open');
                backdrop.hidden = true;
            }
            document.body.classList.remove('nav-open');
            [main, footer, launcher].forEach(function (el) { if (el) el.inert = false; });
            if (restoreFocus !== false) {
                if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
                else toggle.focus();
            }
        }

        toggle.addEventListener('click', function () {
            if (isOpen()) closeMenu(true); else openMenu();
        });
        if (backdrop) backdrop.addEventListener('click', function () { closeMenu(true); });
        $all('a', links).forEach(function (link) {
            link.addEventListener('click', function () { closeMenu(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (!isOpen()) return;
            if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
            if (e.key !== 'Tab') return;
            var items = focusables().filter(function (el) { return el.offsetParent !== null || el === toggle; });
            if (!items.length) return;
            var first = items[0];
            var last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 860 && isOpen()) closeMenu(false);
        });
    }

    /* ========== Active nav link on scroll (home pages) ========== */
    function initActiveNav() {
        var navItems = $all('.nav-link[href^="#"]');
        if (!navItems.length) return;
        var sections = $all('main section[id]');
        if (!sections.length) return;
        var update = function () {
            var y = window.scrollY + 150;
            var activeId = sections[0].id;
            sections.forEach(function (section) {
                if (section.offsetTop <= y) activeId = section.id;
            });
            navItems.forEach(function (link) {
                var active = link.getAttribute('href') === '#' + activeId;
                link.classList.toggle('active', active);
                if (active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* ========== Portfolio (home page) ========== */
    function initPortfolio() {
        var showcaseEl = $('#showcaseGrid');
        var grid = $('#productsGrid');
        if (!showcaseEl || !grid) return;
        var filterBar = $('#filterBar');
        var showAllBtn = $('#showAllProductsBtn');
        var actionsEl = $('#productsActions');

        var allProducts = [];
        var currentFilter = 'all';

        function iconFor(type) {
            var aliases = { voice: 'mic', finance: 'wallet', team: 'users', warehouse: 'box', custom: 'sliders' };
            return ICONS[aliases[type] || type] || ICONS.layers;
        }

        function badgeClass(badge) {
            var slug = String(badge || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
            var map = { live: 'badge-live', ready: 'badge-ready', request: 'badge-request' };
            return map[slug] || 'badge-soft';
        }

        function renderShowcase() {
            var items = allProducts.filter(function (p) { return p.showcase; });
            showcaseEl.innerHTML = items.map(function (p) {
                var title = escapeHtml(p.title);
                var link = safeUrl(p.link);
                var desc = escapeHtml(LANG === 'id' ? (p.description_id || p.description) : p.description);
                var feats = (LANG === 'id' ? (p.features_id || p.features) : p.features) || [];
                var badge = escapeHtml(LANG === 'id' ? (p.badge_id || p.badge) : p.badge);
                var buttonText = escapeHtml(LANG === 'id' ? (p.buttonText_id || p.buttonText) : p.buttonText);
                var img = escapeHtml(p.image || '');
                var cat = CATEGORY_LABEL[LANG][p.category] || '';
                var caseLinks = CASE_LINKS[p.id];
                var caseHref = caseLinks ? caseLinks[LANG] : '';
                var featuresHtml = feats.map(function (f) {
                    return '<li>' + ICONS.check + '<span>' + escapeHtml(f) + '</span></li>';
                }).join('');
                var caseBtn = caseHref
                    ? '<a class="btn btn-outline" href="' + caseHref + '">' + escapeHtml(STR.caseStudy) + ICONS.arrowRight + '</a>'
                    : '';
                return '<article class="showcase-card">' +
                    '<a class="showcase-media" href="' + link + '" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">' +
                        '<img src="/' + img + '" width="900" height="642" alt="' + title + ' — ' + escapeHtml(STR.screenshot) + '" loading="lazy" decoding="async">' +
                    '</a>' +
                    '<div class="showcase-body">' +
                        '<div class="showcase-top">' +
                            '<span class="badge badge-live"><span class="live-dot"></span>' + badge + '</span>' +
                            '<span class="showcase-cat">' + escapeHtml(cat) + '</span>' +
                        '</div>' +
                        '<h3>' + title + '</h3>' +
                        '<p>' + desc + '</p>' +
                        '<ul class="showcase-features">' + featuresHtml + '</ul>' +
                        '<div class="showcase-actions">' +
                            '<a class="btn btn-primary" href="' + link + '" target="_blank" rel="noopener noreferrer">' + buttonText + ICONS.external + '</a>' +
                            caseBtn +
                        '</div>' +
                    '</div>' +
                '</article>';
            }).join('');
        }

        function renderGrid() {
            var items = allProducts.filter(function (p) { return !p.showcase; });
            if (currentFilter !== 'all') {
                items = items.filter(function (p) { return String(p.category || '').toLowerCase() === currentFilter; });
            }
            if (!items.length) {
                grid.innerHTML = '<p class="products-empty">' + escapeHtml(STR.productsEmpty) + '</p>';
                return;
            }
            grid.innerHTML = items.map(function (p) {
                var title = escapeHtml(p.title);
                var badge = escapeHtml(LANG === 'id' ? (p.badge_id || p.badge) : p.badge);
                var desc = escapeHtml(LANG === 'id' ? (p.description_id || p.description) : p.description);
                var feats = (LANG === 'id' ? (p.features_id || p.features) : p.features) || [];
                var buttonText = escapeHtml(LANG === 'id' ? (p.buttonText_id || p.buttonText) : p.buttonText);
                var rawLink = String(p.link || '');
                var linkAttrs;
                if (rawLink.indexOf('action:wa_product') === 0) {
                    linkAttrs = 'href="#" data-wa="1" data-wa-msg="' + escapeHtml(STR.waDemo(p.title)) + '"';
                } else if (rawLink.indexOf('action:wa') === 0) {
                    linkAttrs = 'href="#" data-wa="1" data-wa-msg="' + escapeHtml(STR.waCustom) + '"';
                } else {
                    linkAttrs = 'href="' + safeUrl(rawLink) + '"' + (p.comingSoon ? '' : ' target="_blank" rel="noopener noreferrer"');
                }
                var isRequest = String(p.badge || '').toLowerCase() === 'request';
                var ribbon = p.featured ? '<span class="badge badge-request">' + escapeHtml(STR.ribbon) + '</span>' : '';
                var featuresHtml = feats.map(function (f) {
                    return '<li>' + ICONS.check + '<span>' + escapeHtml(f) + '</span></li>';
                }).join('');
                var disabledAttr = p.comingSoon ? ' aria-disabled="true" tabindex="-1"' : '';
                return '<article class="product-card">' +
                    '<div class="product-card-top">' +
                        '<div class="product-icon" aria-hidden="true">' + iconFor(p.icon) + '</div>' +
                        '<span class="product-badge badge ' + badgeClass(p.badge) + '">' + badge + '</span>' +
                    '</div>' +
                    '<h3>' + title + '</h3>' +
                    '<div class="p-content-wrap">' +
                        '<p class="p-desc">' + desc + '</p>' +
                        '<ul class="product-features">' + featuresHtml + '</ul>' +
                    '</div>' +
                    (ribbon ? '<div class="p-ribbon">' + ribbon + '</div>' : '') +
                    '<a ' + linkAttrs + ' class="btn ' + (isRequest ? 'btn-outline' : 'btn-primary') + '"' + disabledAttr + '>' + buttonText + '</a>' +
                '</article>';
            }).join('');
        }

        function renderAll() {
            renderShowcase();
            renderGrid();
            if (actionsEl) actionsEl.hidden = true;
        }

        if (filterBar) {
            filterBar.addEventListener('click', function (e) {
                var tab = e.target.closest('.filter-tab');
                if (!tab) return;
                $all('.filter-tab', filterBar).forEach(function (t) {
                    var active = t === tab;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
                currentFilter = tab.getAttribute('data-category') || 'all';
                renderGrid();
            });
        }
        if (showAllBtn) showAllBtn.hidden = true;

        fetch('/data.json')
            .then(function (res) {
                if (!res.ok) throw new Error('bad status');
                return res.json();
            })
            .then(function (data) {
                allProducts = (data && Array.isArray(data.products)) ? data.products : [];
                renderAll();
            })
            .catch(function () {
                var fallback = '<p class="products-empty">' + escapeHtml(STR.productsError) + '</p>';
                showcaseEl.innerHTML = fallback;
                grid.innerHTML = '';
            });
    }

    /* ========== Nexy dialog ========== */
    function initNexy() {
        var dialog = $('#nexyDialog');
        if (!dialog || typeof dialog.showModal !== 'function') return;

        var el = {
            thread: $('#nexyChatThread', dialog),
            quick: $('#nexyQuickReplies', dialog),
            form: $('#nexyForm', dialog),
            prompt: $('#nexyPrompt', dialog),
            sendBtn: $('#nexySendBtn', dialog),
            toggleLead: $('#nexyToggleLead', dialog),
            resetBtn: $('#nexyReset', dialog),
            result: $('#nexyResult', dialog),
            resTitle: $('#resTitle', dialog),
            resNote: $('#resNote', dialog),
            resPrice: $('#resPrice', dialog),
            resTime: $('#resTime', dialog),
            resStack: $('#resStack', dialog),
            resFeatures: $('#resFeatures', dialog),
            leadBox: $('#nexyLeadBox', dialog),
            leadName: $('#leadName', dialog),
            leadWa: $('#leadWa', dialog),
            leadEmail: $('#leadEmail', dialog),
            leadCompany: $('#leadCompany', dialog),
            sendLeadBtn: $('#nexySendLead', dialog),
            waBtn: $('#nexyWaBtn', dialog),
            leadStatus: $('#nexyLeadStatus', dialog)
        };

        var STORE_KEY = 'nexwave_nexy_v2';
        var SESSION_KEY = 'nexwave_nexy_session';
        var state = { messages: [], estimate: null, leadLocked: false, leadVisible: false };
        var busy = false;
        var lastTrigger = null;

        function getSessionId() {
            try {
                var sid = sessionStorage.getItem(SESSION_KEY);
                if (!sid) {
                    sid = 'nw_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
                    sessionStorage.setItem(SESSION_KEY, sid);
                }
                return sid;
            } catch (err) {
                return 'nw_' + Date.now().toString(36);
            }
        }

        function loadState() {
            try {
                var raw = sessionStorage.getItem(STORE_KEY);
                if (!raw) return;
                var parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.messages) && parsed.messages.length) {
                    state.messages = parsed.messages.filter(function (m) {
                        return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string';
                    });
                    state.estimate = parsed.estimate && typeof parsed.estimate === 'object' ? parsed.estimate : null;
                    state.leadLocked = Boolean(parsed.leadLocked);
                    state.leadVisible = Boolean(parsed.leadVisible || parsed.estimate);
                }
            } catch (err) { /* ignore corrupt storage */ }
        }

        function saveState() {
            try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* storage full or blocked */ }
        }

        function renderThread(typing) {
            el.thread.innerHTML = '';
            state.messages.forEach(function (m) {
                var bubble = document.createElement('div');
                bubble.className = 'nexy-msg ' + (m.role === 'user' ? 'nexy-msg-user' : 'nexy-msg-bot');
                bubble.textContent = m.content;
                el.thread.appendChild(bubble);
            });
            if (typing) {
                var t = document.createElement('div');
                t.className = 'nexy-msg nexy-msg-bot nexy-msg-typing';
                t.textContent = STR.nexy.typing;
                el.thread.appendChild(t);
            }
            el.thread.scrollTop = el.thread.scrollHeight;
        }

        function renderQuickReplies(items) {
            el.quick.innerHTML = '';
            (Array.isArray(items) ? items : []).forEach(function (label) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'nexy-chip';
                btn.textContent = label;
                btn.addEventListener('click', function () { sendMessage(label); });
                el.quick.appendChild(btn);
            });
        }

        function renderEstimate() {
            var est = state.estimate;
            if (!est) { el.result.hidden = true; return; }
            el.resTitle.textContent = est.title || '';
            el.resNote.textContent = est.priceNote || '';
            el.resPrice.textContent = est.priceRange || '-';
            el.resTime.textContent = est.timeline || '-';
            el.resStack.textContent = est.techStack || '-';
            el.resFeatures.innerHTML = '';
            (est.features || []).forEach(function (f) {
                var li = document.createElement('li');
                li.textContent = f;
                el.resFeatures.appendChild(li);
            });
            el.result.hidden = false;
        }

        function buildWaSummary() {
            var userTurns = state.messages.filter(function (m) { return m.role === 'user'; })
                .map(function (m) { return m.content; }).join(' | ');
            var n = STR.nexy;
            if (state.estimate) {
                return n.waSummaryHeader + '\n\n' +
                    '• ' + n.waSummaryNeed + ': ' + (userTurns || '-') + '\n' +
                    '• ' + n.waSummaryEstimate + ': ' + (state.estimate.title || '-') + '\n' +
                    '• ' + n.waSummaryPrice + ': ' + (state.estimate.priceRange || '-') + '\n' +
                    '• ' + n.waSummaryTime + ': ' + (state.estimate.timeline || '-') + '\n' +
                    '• ' + n.waSummaryStack + ': ' + (state.estimate.techStack || '-');
            }
            return n.waSummaryHeader + '\n\n' + n.waSummaryNeed + ': ' + (userTurns || '-');
        }

        function updateWaLink() {
            if (!el.waBtn) return;
            el.waBtn.setAttribute('href', '#');
            el.waBtn.setAttribute('data-wa', '1');
            el.waBtn.setAttribute('data-wa-msg', buildWaSummary());
            el.waBtn.removeAttribute('target');
            el.waBtn.removeAttribute('rel');
        }

        function showLeadStatus(text, isError) {
            el.leadStatus.textContent = text;
            el.leadStatus.className = 'nexy-lead-status' + (isError ? ' is-error' : '');
            el.leadStatus.hidden = false;
        }

        function lockLeadForm() {
            state.leadLocked = true;
            [el.leadName, el.leadWa, el.leadEmail, el.sendLeadBtn].forEach(function (node) {
                if (node) node.disabled = true;
            });
            if (el.toggleLead) el.toggleLead.hidden = true;
        }

        function syncLeadUi() {
            if (state.leadLocked) {
                el.leadBox.hidden = false;
                lockLeadForm();
                showLeadStatus(STR.nexy.leadOk, false);
                return;
            }
            el.leadBox.hidden = !state.leadVisible;
        }

        function resetConversation() {
            state.messages = [{ role: 'assistant', content: STR.nexy.welcome }];
            state.estimate = null;
            state.leadLocked = false;
            state.leadVisible = false;
            busy = false;
            renderThread(false);
            renderQuickReplies(STR.nexy.starters);
            renderEstimate();
            el.result.hidden = true;
            el.leadBox.hidden = true;
            el.leadStatus.hidden = true;
            [el.leadName, el.leadWa, el.leadEmail, el.sendLeadBtn, el.toggleLead].forEach(function (node) {
                if (node) node.disabled = false;
            });
            if (el.toggleLead) el.toggleLead.hidden = false;
            updateWaLink();
            saveState();
        }

        function setBusy(value) {
            busy = value;
            el.sendBtn.disabled = value;
            el.prompt.disabled = value;
        }

        function sendMessage(textOverride) {
            var text = (typeof textOverride === 'string' ? textOverride : el.prompt.value || '').trim();
            if (!text) {
                if (typeof textOverride !== 'string') el.prompt.focus();
                return;
            }
            if (busy) return;
            if (typeof textOverride !== 'string') el.prompt.value = '';

            state.messages.push({ role: 'user', content: text });
            setBusy(true);
            renderThread(true);
            renderQuickReplies([]);
            updateWaLink();
            saveState();

            var history = state.messages.slice(1).map(function (m) { return { role: m.role, content: m.content }; });

            fetchWithTimeout(API_BASE + '/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: getSessionId(),
                    page: window.location.href,
                    lang: LANG,
                    messages: history
                })
            }, 30000)
                .then(function (res) {
                    return readJson(res).then(function (data) { return { res: res, data: data }; });
                })
                .then(function (out) {
                    if (!out.res.ok) {
                        var err = new Error('request failed');
                        err.code = out.res.status;
                        throw err;
                    }
                    var data = out.data || {};
                    var reply = data.reply || (LANG === 'id' ? 'Maaf, bisa ulangi pertanyaannya?' : 'Sorry, could you rephrase that?');
                    state.messages.push({ role: 'assistant', content: reply });
                    if (data.estimate) {
                        state.estimate = data.estimate;
                        renderEstimate();
                    }
                    if (data.leadReady || state.estimate) {
                        state.leadVisible = true;
                        el.leadBox.hidden = false;
                    }
                    renderThread(false);
                    renderQuickReplies(data.quickReplies);
                    updateWaLink();
                    saveState();
                })
                .catch(function (err) {
                    var msg = STR.nexy.errorGeneric;
                    if (err && err.code === 429) msg = STR.nexy.errorRate;
                    if (err && err.name === 'AbortError') msg = STR.nexy.errorTimeout;
                    state.messages.push({ role: 'assistant', content: msg });
                    state.leadVisible = true;
                    el.leadBox.hidden = false;
                    renderThread(false);
                    renderQuickReplies(STR.nexy.starters);
                    saveState();
                })
                .finally(function () {
                    setBusy(false);
                    if (el.prompt) el.prompt.focus();
                });
        }

        function sendLead() {
            if (state.leadLocked || el.sendLeadBtn.disabled) return;
            var name = (el.leadName.value || '').trim();
            var whatsapp = (el.leadWa.value || '').trim();
            var email = (el.leadEmail.value || '').trim();
            if (!whatsapp && !email) { showLeadStatus(STR.nexy.leadRequired, true); return; }
            if (email && !EMAIL_RE.test(email)) { showLeadStatus(STR.nexy.leadBadEmail, true); return; }
            if (whatsapp && !isValidPhone(whatsapp)) { showLeadStatus(STR.nexy.leadBadPhone, true); return; }

            el.sendLeadBtn.disabled = true;
            showLeadStatus(STR.nexy.leadSending, false);

            fetchWithTimeout(API_BASE + '/lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: getSessionId(),
                    page: window.location.href,
                    lang: LANG,
                    source: 'nexy',
                    name: name,
                    whatsapp: whatsapp,
                    email: email,
                    company: el.leadCompany ? el.leadCompany.value : '',
                    estimate: state.estimate,
                    messages: state.messages.slice(1)
                })
            }, 30000)
                .then(function (res) {
                    return readJson(res).then(function (data) { return { ok: res.ok, data: data }; });
                })
                .then(function (out) {
                    if (!out.ok) throw new Error('lead failed');
                    state.leadVisible = true;
                    lockLeadForm();
                    showLeadStatus(STR.nexy.leadOk, false);
                    saveState();
                })
                .catch(function () {
                    el.sendLeadBtn.disabled = false;
                    showLeadStatus(STR.nexy.leadError, true);
                });
        }

        function openDialog(trigger) {
            lastTrigger = trigger || null;
            if (!state.messages.length) resetConversation(); else syncLeadUi();
            renderThread(false);
            renderEstimate();
            updateWaLink();
            if (!dialog.open) dialog.showModal();
            document.body.classList.add('modal-open');
            window.setTimeout(function () {
                var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
                if (fine) el.prompt.focus(); else el.sendBtn.focus();
            }, 40);
        }

        function onDialogClosed() {
            document.body.classList.remove('modal-open');
            if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
        }

        function closeDialog() {
            if (dialog.open) dialog.close();
            onDialogClosed();
        }

        dialog.addEventListener('close', onDialogClosed);
        dialog.addEventListener('cancel', onDialogClosed);
        dialog.addEventListener('click', function (e) {
            if (e.target === dialog) closeDialog();
        });

        $all('[data-open-nexy]').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                openDialog(btn);
            });
        });
        $all('[data-close-nexy]', dialog).forEach(function (btn) {
            btn.addEventListener('click', closeDialog);
        });

        el.form.addEventListener('submit', function (e) {
            e.preventDefault();
            sendMessage();
        });
        el.prompt.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        el.toggleLead.addEventListener('click', function () {
            el.leadBox.hidden = !el.leadBox.hidden;
            if (!el.leadBox.hidden && el.leadName) el.leadName.focus();
        });
        el.resetBtn.addEventListener('click', function () {
            resetConversation();
            el.prompt.focus();
        });
        el.sendLeadBtn.addEventListener('click', sendLead);

        loadState();
        if (state.messages.length) {
            renderThread(false);
            renderEstimate();
            syncLeadUi();
        }
    }

    /* ========== Contact form ========== */
    function initContactForm() {
        var form = $('#contactForm');
        if (!form) return;
        var status = $('#contactStatus', form);
        var submitBtn = $('button[type="submit"]', form);

        function setStatus(text, type) {
            status.textContent = text;
            status.className = 'form-status' + (type ? ' is-' + type : '');
            status.hidden = false;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submitBtn.disabled) return;
            var name = (form.elements.name.value || '').trim();
            var email = (form.elements.email.value || '').trim();
            var whatsapp = (form.elements.whatsapp.value || '').trim();
            var notes = (form.elements.notes.value || '').trim();
            var company = form.elements.company ? form.elements.company.value : '';

            if (!name || !notes) { setStatus(STR.form.required, 'error'); return; }
            if (!email && !whatsapp) { setStatus(STR.form.contactRequired, 'error'); return; }
            if (email && !EMAIL_RE.test(email)) { setStatus(STR.form.badEmail, 'error'); return; }
            if (whatsapp && !isValidPhone(whatsapp)) { setStatus(STR.form.badPhone, 'error'); return; }

            submitBtn.disabled = true;
            setStatus(STR.form.sending, '');

            fetchWithTimeout(API_BASE + '/lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: 'contact_' + Date.now().toString(36),
                    page: window.location.href,
                    lang: LANG,
                    source: 'contact_form',
                    name: name,
                    whatsapp: whatsapp,
                    email: email,
                    notes: notes,
                    company: company,
                    messages: [{ role: 'user', content: notes }]
                })
            }, 30000)
                .then(function (res) {
                    return readJson(res).then(function (data) { return { ok: res.ok, data: data }; });
                })
                .then(function (out) {
                    if (!out.ok) throw new Error('contact failed');
                    setStatus(STR.form.ok, 'success');
                    $all('input, textarea, button', form).forEach(function (node) {
                        if (node !== submitBtn) node.disabled = true;
                    });
                    submitBtn.disabled = true;
                    submitBtn.textContent = LANG === 'id' ? 'Terkirim' : 'Sent';
                })
                .catch(function () {
                    submitBtn.disabled = false;
                    setStatus(STR.form.error, 'error');
                });
        });
    }

    /* ========== Floating actions: step aside near contact/footer ========== */
    function initFloatingVisibility() {
        var actions = $('#floatingActions');
        if (!actions || !('IntersectionObserver' in window)) return;
        var targets = [$('#contact'), $('#siteFooter')].filter(Boolean);
        if (!targets.length) return;
        var visible = [];
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var idx = visible.indexOf(entry.target);
                if (entry.isIntersecting && idx === -1) visible.push(entry.target);
                if (!entry.isIntersecting && idx !== -1) visible.splice(idx, 1);
            });
            actions.classList.toggle('is-suppressed', visible.length > 0);
        }, { rootMargin: '0px 0px -20px 0px', threshold: 0.02 });
        targets.forEach(function (target) { observer.observe(target); });
    }

    function init() {
        initSecureWa();
        initNav();
        initActiveNav();
        initPortfolio();
        initNexy();
        initContactForm();
        initFloatingVisibility();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
