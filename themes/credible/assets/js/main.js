(() => {
  const root = document.documentElement;

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      btn.setAttribute('aria-pressed', String(next === 'dark'));
    });
  });

  // Mobile nav
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menuBtn.focus(); }
    });
  }

  // "/" or Cmd/Ctrl+K opens search
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
      const input = document.getElementById('search-input');
      e.preventDefault();
      if (input) input.focus();
      else window.location.href = root.dataset.searchUrl || '/search/';
    }
  });

  // Screen-reader announcements
  const live = document.createElement('div');
  live.className = 'visually-hidden';
  live.setAttribute('role', 'status');
  document.body.appendChild(live);
  const announce = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };

  // Code blocks: header markup is rendered by Hugo (render-codeblock.html); JS only wires copy.
  document.querySelectorAll('.code-block .copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.closest('.code-block').querySelector('pre code') || btn.closest('.code-block').querySelector('pre');
      const text = code.innerText.replace(/\n$/, '');
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        announce('Code copied to clipboard');
      } catch (e) {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1800);
    });
  });

  // TOC scroll-spy
  const tocLinks = [...document.querySelectorAll('.toc-rail .toc a[href^="#"]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    tocLinks.forEach((a) => {
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (el) map.set(el, a);
    });
    let current;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          if (current) current.classList.remove('active');
          current = map.get(en.target);
          if (current) current.classList.add('active');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    map.forEach((_, el) => io.observe(el));
  }

  // Copy-link share button
  document.querySelectorAll('[data-copy-link]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyLink);
        btn.classList.add('copied');
        announce('Link copied to clipboard');
        setTimeout(() => btn.classList.remove('copied'), 1800);
      } catch (e) {}
    });
  });

  // Lazy third parties: comments load when scrolled near, ads after the page is idle.
  const comments = document.querySelector('[data-commentbox]');
  if (comments) {
    const load = () => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/commentbox.io/dist/commentBox.min.js';
      s.async = true;
      s.onload = () => {
        if (!window.commentBox) return;
        const cs = getComputedStyle(root);
        const v = (n) => cs.getPropertyValue(n).trim();
        window.commentBox(comments.dataset.commentbox, { backgroundColor: v('--surface'), textColor: v('--text'), subtextColor: v('--muted') });
      };
      document.body.appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '600px' });
      io.observe(comments);
    } else load();
  }

  const adClient = root.dataset.adClient;
  if (adClient) {
    const loadAds = () => {
      const s = document.createElement('script');
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(adClient);
      document.head.appendChild(s);
    };
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    if (document.readyState === 'complete') idle(loadAds);
    else window.addEventListener('load', () => idle(loadAds), { once: true });
  }
})();
