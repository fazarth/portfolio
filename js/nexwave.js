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

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();
