(() => {
  const input = document.getElementById('search-input');
  const list = document.getElementById('search-results');
  const status = document.getElementById('search-status');
  if (!input || !list) return;

  let fuse;
  let loading;
  const ensureIndex = () => {
    if (fuse) return Promise.resolve(fuse);
    if (!loading) {
      loading = fetch(input.dataset.index)
        .then((r) => r.json())
        .then((data) => {
          fuse = new Fuse(data, {
            keys: [{ name: 'title', weight: 0.6 }, { name: 'tags', weight: 0.2 }, { name: 'summary', weight: 0.15 }, { name: 'content', weight: 0.05 }],
            ignoreLocation: true,
            threshold: 0.35,
            minMatchCharLength: 2,
          });
          return fuse;
        });
    }
    return loading;
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const render = (q) => {
    if (!q || q.trim().length < 2) {
      list.innerHTML = '';
      status.textContent = '';
      return;
    }
    ensureIndex().then((f) => {
      const results = f.search(q.trim(), { limit: 12 });
      list.innerHTML = results.map(({ item }) =>
        `<li><a href="${esc(item.permalink)}"><strong>${esc(item.title)}</strong><span>${esc(item.summary)}</span></a></li>`
      ).join('');
      status.textContent = results.length ? `${results.length} result${results.length === 1 ? '' : 's'} for “${q.trim()}”` : `No results for “${q.trim()}”. Try a broader term.`;
    });
  };

  let t;
  input.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      render(input.value);
      const url = new URL(window.location);
      if (input.value) url.searchParams.set('q', input.value); else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }, 120);
  });
  input.addEventListener('focus', ensureIndex, { once: true });

  // Arrow-key navigation from the input into results
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { const first = list.querySelector('a'); if (first) { e.preventDefault(); first.focus(); } }
  });
  list.addEventListener('keydown', (e) => {
    const links = [...list.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
  });

  const q = new URLSearchParams(window.location.search).get('q');
  if (q) { input.value = q; render(q); }
})();
