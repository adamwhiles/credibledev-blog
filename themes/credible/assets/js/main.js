(() => {
  const root = document.documentElement;

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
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
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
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

  // Code blocks: language label + copy button
  document.querySelectorAll('.prose div.highlight, .prose > pre').forEach((block) => {
    if (block.closest('.code-block')) return;
    const pre = block.tagName === 'PRE' ? block : block.querySelector('pre');
    if (!pre) return;
    const code = pre.querySelector('code');
    const lang = (code && code.dataset.lang) || '';
    const wrap = document.createElement('div');
    wrap.className = 'code-block';
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = '<span class="code-lang"></span><button type="button" class="copy-btn" aria-label="Copy code to clipboard">Copy</button>';
    head.querySelector('.code-lang').textContent = lang || 'code';
    block.parentNode.insertBefore(wrap, block);
    wrap.append(head, block);
    const btn = head.querySelector('.copy-btn');
    btn.addEventListener('click', async () => {
      const text = (code || pre).innerText.replace(/\n$/, '');
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.classList.add('copied');
      } catch (e) {
        btn.textContent = 'Press ⌘C';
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
        btn.setAttribute('aria-label', 'Link copied');
        btn.classList.add('copied');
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
