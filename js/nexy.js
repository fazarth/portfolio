(function () {
  const DEFAULT_API = 'https://quote.nexwave.tech';
  const WA_NUMBER = '6285624538522';

  const modal = document.getElementById('aiQuoteModal');
  const isInline = Boolean(modal && modal.dataset.mode === 'inline');
  const closeBtn = document.getElementById('closeAiQuoteBtn');
  const quoteForm = document.getElementById('aiQuoteForm');
  const promptInput = document.getElementById('quotePrompt');
  const chatThread = document.getElementById('nexyChatThread');
  const quickRepliesBox = document.getElementById('nexyQuickReplies');
  const resultBox = document.getElementById('quoteResultBox');
  const leadBox = document.getElementById('nexyLeadBox');
  const toggleLeadBtn = document.getElementById('toggleLeadBoxBtn');
  const resetChatBtn = document.getElementById('resetNexyChatBtn');
  const submitLeadBtn = document.getElementById('submitLeadBtn');
  const leadStatus = document.getElementById('nexyLeadStatus');
  const calcBtn = document.getElementById('calcSubmitBtn');
  const sendWaQuoteBtn = document.getElementById('sendWaQuoteBtn');

  if (!quoteForm || !chatThread) return;

  let chatMessages = [];
  let latestEstimate = null;
  let isSending = false;
  let lastGeneratedWaText = '';

  function getLang() {
    if (window.NEXY_LANG === 'en' || window.NEXY_LANG === 'id') return window.NEXY_LANG;
    return (document.documentElement.lang || '').toLowerCase().startsWith('en') ? 'en' : 'id';
  }

  function getApiBase() {
    const attr = modal && modal.getAttribute('data-quote-api');
    return (attr || DEFAULT_API).replace(/\/+$/, '');
  }

  function getSessionId() {
    try {
      let sid = sessionStorage.getItem('nexwave_nexy_session');
      if (!sid) {
        sid = 'nw_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('nexwave_nexy_session', sid);
      }
      return sid;
    } catch {
      return 'nw_' + Date.now().toString(36);
    }
  }

  function starterReplies() {
    return getLang() === 'id'
      ? ['Bikin AI Chatbot', 'Butuh WMS / ERP', 'Tanya harga & proses']
      : ['Build an AI Chatbot', 'Need WMS / ERP', 'Ask pricing & timeline'];
  }

  function welcomeText() {
    return getLang() === 'id'
      ? 'Halo! Saya Nexy dari NexWave Tech. Mau tanya layanan kami (web, mobile, WMS/ERP, AI chatbot) atau langsung hitung estimasi proyek?'
      : 'Hi! I am Nexy from NexWave Tech. Want to ask about our services (web, mobile, WMS/ERP, AI chatbot) or get an initial project estimate?';
  }

  function renderThread(typing) {
    chatThread.innerHTML = '';
    for (const m of chatMessages) {
      const bubble = document.createElement('div');
      bubble.className = 'nexy-msg ' + (m.role === 'user' ? 'nexy-msg-user' : 'nexy-msg-bot');
      bubble.textContent = m.content;
      chatThread.appendChild(bubble);
    }
    if (typing) {
      const t = document.createElement('div');
      t.className = 'nexy-msg nexy-msg-bot nexy-msg-typing';
      t.textContent = getLang() === 'id' ? 'Nexy sedang mengetik...' : 'Nexy is typing...';
      chatThread.appendChild(t);
    }
    chatThread.scrollTop = chatThread.scrollHeight;
  }

  function renderQuickReplies(items) {
    if (!quickRepliesBox) return;
    quickRepliesBox.innerHTML = '';
    const list = Array.isArray(items) && items.length ? items : [];
    for (const label of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nexy-chip';
      btn.textContent = label;
      btn.addEventListener('click', function () {
        sendChatMessage(label);
      });
      quickRepliesBox.appendChild(btn);
    }
  }

  function renderEstimate(est) {
    if (!resultBox) return;
    if (!est) {
      resultBox.style.display = 'none';
      return;
    }
    document.getElementById('resTitle').textContent = est.title || '';
    document.getElementById('resPriceNote').textContent = est.priceNote || '';
    document.getElementById('resPrice').textContent = est.priceRange || '-';
    document.getElementById('resTime').textContent = est.timeline || '-';
    document.getElementById('resStack').textContent = est.techStack || '-';
    const featList = document.getElementById('resFeatures');
    featList.innerHTML = '';
    for (const f of (est.features || [])) {
      const li = document.createElement('li');
      li.textContent = '✓ ' + f;
      featList.appendChild(li);
    }
    resultBox.style.display = 'block';
  }

  function buildWaSummary() {
    const lang = getLang();
    const userTurns = chatMessages.filter(function (m) { return m.role === 'user'; }).map(function (m) { return m.content; }).join(' | ');
    if (latestEstimate) {
      return lang === 'id'
        ? 'Halo NexWave Tech! Saya baru konsultasi dengan Nexy di website:\n\nKebutuhan: ' + (userTurns || '-') + '\nSolusi: ' + latestEstimate.title + '\nEstimasi: ' + latestEstimate.priceRange + '\nTimeline: ' + latestEstimate.timeline + '\nStack: ' + latestEstimate.techStack
        : 'Hello NexWave Tech! I just consulted with Nexy on your website:\n\nBrief: ' + (userTurns || '-') + '\nSolution: ' + latestEstimate.title + '\nEstimate: ' + latestEstimate.priceRange + '\nTimeline: ' + latestEstimate.timeline + '\nStack: ' + latestEstimate.techStack;
    }
    return lang === 'id'
      ? 'Halo NexWave Tech! Saya baru chat dengan Nexy di website:\n\nPertanyaan/Kebutuhan: ' + (userTurns || '-')
      : 'Hello NexWave Tech! I just chatted with Nexy on your website:\n\nQuestion/Need: ' + (userTurns || '-');
  }

  function resetConversation() {
    chatMessages = [{ role: 'assistant', content: welcomeText() }];
    latestEstimate = null;
    lastGeneratedWaText = buildWaSummary();
    renderThread(false);
    renderQuickReplies(starterReplies());
    renderEstimate(null);
    if (leadBox) leadBox.style.display = 'none';
    if (leadStatus) leadStatus.style.display = 'none';
  }

  async function sendChatMessage(textOverride) {
    const lang = getLang();
    const text = (typeof textOverride === 'string' ? textOverride : (promptInput ? promptInput.value : '')).trim();
    if (!text || isSending) return;
    if (!textOverride && promptInput) promptInput.value = '';

    chatMessages.push({ role: 'user', content: text });
    isSending = true;
    if (calcBtn) calcBtn.disabled = true;
    renderThread(true);
    renderQuickReplies([]);

    try {
      const historyPayload = chatMessages.slice(1).map(function (m) {
        return { role: m.role, content: m.content };
      });
      const response = await fetch(getApiBase() + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: getSessionId(),
          page: window.location.href,
          lang: lang,
          messages: historyPayload
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || (lang === 'id' ? 'Gagal menghubungi AI Engine.' : 'Failed to reach AI Engine.'));
      }

      const reply = result.reply || (lang === 'id' ? 'Maaf, bisa ulangi pertanyaannya?' : 'Sorry, could you rephrase that?');
      chatMessages.push({ role: 'assistant', content: reply });
      if (result.estimate) {
        latestEstimate = result.estimate;
        renderEstimate(latestEstimate);
      }
      if (result.leadReady || latestEstimate) {
        if (leadBox) leadBox.style.display = 'block';
      }
      lastGeneratedWaText = buildWaSummary();
      renderThread(false);
      renderQuickReplies(result.quickReplies);
    } catch (err) {
      chatMessages.push({
        role: 'assistant',
        content: lang === 'id'
          ? 'Maaf, koneksi ke asisten sedang terganggu. Anda bisa tinggalkan kontak di bawah atau langsung chat WhatsApp tim kami.'
          : 'Sorry, the assistant connection is temporarily unavailable. You can leave your contact below or chat our team on WhatsApp.'
      });
      if (leadBox) leadBox.style.display = 'block';
      renderThread(false);
      renderQuickReplies(starterReplies());
    } finally {
      isSending = false;
      if (calcBtn) calcBtn.disabled = false;
      if (promptInput) promptInput.focus();
    }
  }

  function openNexyModal(starterPrompt) {
    if (!modal) return;
    if (!chatMessages.length) resetConversation();
    if (!isInline) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
    }
    if (starterPrompt) {
      sendChatMessage(starterPrompt);
    } else if (promptInput) {
      promptInput.focus();
    }
  }

  function closeQuoteModal() {
    if (!modal || isInline) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-nexy]').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      const customPrompt = trigger.getAttribute('data-nexy-prompt') || '';
      openNexyModal(customPrompt);
    });
  });

  if (closeBtn && !isInline) {
    closeBtn.addEventListener('click', closeQuoteModal);
  }
  if (modal && !isInline) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeQuoteModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeQuoteModal();
    });
  }

  quoteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    sendChatMessage();
  });

  if (promptInput) {
    promptInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }

  if (toggleLeadBtn && leadBox) {
    toggleLeadBtn.addEventListener('click', function () {
      leadBox.style.display = leadBox.style.display === 'none' ? 'block' : 'none';
    });
  }

  if (resetChatBtn) {
    resetChatBtn.addEventListener('click', resetConversation);
  }

  if (submitLeadBtn) {
    submitLeadBtn.addEventListener('click', async function () {
      const lang = getLang();
      const name = (document.getElementById('leadNameInput')?.value || '').trim();
      const whatsapp = (document.getElementById('leadWaInput')?.value || '').trim();
      const email = (document.getElementById('leadEmailInput')?.value || '').trim();
      if (!whatsapp && !email) {
        if (leadStatus) {
          leadStatus.textContent = lang === 'id'
            ? 'Mohon isi nomor WhatsApp atau email.'
            : 'Please enter a WhatsApp number or email.';
          leadStatus.className = 'nexy-lead-status is-error';
          leadStatus.style.display = 'block';
        }
        return;
      }
      submitLeadBtn.disabled = true;
      try {
        const res = await fetch(getApiBase() + '/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: getSessionId(),
            page: window.location.href,
            lang: lang,
            name: name,
            whatsapp: whatsapp,
            email: email,
            estimate: latestEstimate,
            messages: chatMessages.slice(1)
          })
        });
        const data = await res.json();
        if (leadStatus) {
          leadStatus.textContent = data.message || data.error || 'Done';
          leadStatus.className = res.ok ? 'nexy-lead-status' : 'nexy-lead-status is-error';
          leadStatus.style.display = 'block';
        }
      } catch {
        if (leadStatus) {
          leadStatus.textContent = lang === 'id'
            ? 'Gagal mengirim. Silakan klik Lanjut ke WhatsApp.'
            : 'Failed to send. Please continue on WhatsApp.';
          leadStatus.className = 'nexy-lead-status is-error';
          leadStatus.style.display = 'block';
        }
      } finally {
        submitLeadBtn.disabled = false;
      }
    });
  }

  if (sendWaQuoteBtn) {
    sendWaQuoteBtn.addEventListener('click', function () {
      const summary = lastGeneratedWaText || buildWaSummary();
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(summary), '_blank', 'noopener');
    });
  }

  window.NexyChat = {
    reset: resetConversation,
    send: sendChatMessage,
    open: openNexyModal
  };

  if (isInline) {
    resetConversation();
    const params = new URLSearchParams(window.location.search);
    const svc = params.get('service');
    if (svc) {
      const servicePrompts = getLang() === 'en'
        ? {
            web: 'I want an estimate for a Web App / Company Portal.',
            mobile: 'I want an estimate for a Mobile App (Flutter / PWA).',
            enterprise: 'I want an estimate for an Enterprise Software (WMS / ERP) system.',
            uiux: 'I want an estimate for UI/UX & Product Design.',
            ai: 'I want an estimate for AI Agent & Workflow Automation.',
            cloud: 'I want an estimate for Cloud & DevOps infrastructure setup.',
            consulting: 'I want an IT Consulting / system audit.',
            maintenance: 'I want an estimate for monthly Maintenance & Support SLA.',
            saas: 'I want an estimate to build a multi-tenant SaaS MVP.',
            whitelabel: 'I want an estimate for a White-label SaaS platform.',
            billing: 'I want an estimate for Subscription & Billing integration.',
            api: 'I want an estimate for REST API & system integration.'
          }
        : {
            web: 'Saya ingin estimasi pembuatan Web App / Portal.',
            mobile: 'Saya ingin estimasi pembuatan Mobile App (Flutter / PWA).',
            enterprise: 'Saya ingin estimasi sistem Enterprise (WMS / ERP).',
            uiux: 'Saya ingin estimasi jasa UI/UX & Product Design.',
            ai: 'Saya ingin estimasi pembuatan AI Agent & Automasi Workflow.',
            cloud: 'Saya ingin estimasi setup Cloud & DevOps.',
            consulting: 'Saya butuh konsultasi / audit sistem IT.',
            maintenance: 'Saya ingin estimasi paket Maintenance & Support SLA.',
            saas: 'Saya ingin estimasi pembuatan produk SaaS MVP.',
            whitelabel: 'Saya ingin estimasi platform White-label SaaS.',
            billing: 'Saya ingin estimasi integrasi Subscription & Billing.',
            api: 'Saya ingin estimasi pembuatan API & Integrasi sistem.'
          };
      if (servicePrompts[svc]) {
        sendChatMessage(servicePrompts[svc]);
      }
    }
  }
})();
