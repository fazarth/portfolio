(function () {
  const WA_NUMBER = '6285624538522';
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('nexwave-theme');

  function applyTheme(mode) {
    if (mode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeBtn.dataset.mode = mode;
    }
  }

  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = root.classList.contains('dark') ? 'light' : 'dark';
      localStorage.setItem('nexwave-theme', next);
      applyTheme(next);
    });
  }

  // Mobile navigation drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Hero Interactive Architecture Blueprint tabs
  const bpTabs = document.querySelectorAll('.blueprint-tab');
  const bpViews = document.querySelectorAll('.blueprint-view');
  bpTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const target = tab.getAttribute('data-bp');
      bpTabs.forEach(function (t) { t.classList.remove('active'); });
      bpViews.forEach(function (v) { v.classList.remove('active'); });
      tab.classList.add('active');
      const view = document.querySelector('.blueprint-view[data-bp="' + target + '"]');
      if (view) view.classList.add('active');
    });
  });

  // Service category filter tabs
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card-dark[data-pillar]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      serviceCards.forEach(function (card) {
        const pillar = card.getAttribute('data-pillar');
        const show = filter === 'all' || pillar === filter;
        card.classList.toggle('hidden-card', !show);
      });
    });
  });

  // FAQ accordion
  document.querySelectorAll('.faq-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // Quick WhatsApp action links
  document.querySelectorAll('[data-wa-topic]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      const topic = el.getAttribute('data-wa-topic') || 'Konsultasi Proyek NexWave Tech';
      const msg = encodeURIComponent('Halo NexWave Tech, saya ingin konsultasi mengenai: ' + topic);
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + msg, '_blank', 'noopener');
    });
  });

  // Scroll reveal animations
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();
