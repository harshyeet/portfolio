// blogs page: search box + tags dropdown. the choice is kept in the url so it can be shared.
(() => {
  const form = document.getElementById('find');
  if (!form) return;
  const input = form.elements.q, list = document.getElementById('posts');
  const found = document.getElementById('found'), none = document.getElementById('none');
  const btn = form.querySelector('.tags-btn'), menu = form.querySelector('.tags-menu');
  const boxes = [...form.querySelectorAll('[name=tag]')];
  const clean = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
  const posts = [...list.querySelectorAll('li')].map(el => ({
    el, tags: (el.dataset.tags || '').split('|'), path: el.querySelector('a').getAttribute('href'),
    text: clean([...el.querySelectorAll('.row-main > *')].map(x => x.textContent).join(' ') + ' ' + (el.dataset.tags || '')),
  }));

  // full post text, only downloaded once someone searches
  let loading;
  const load = () => loading ||= fetch(form.dataset.index).then(r => { if (!r.ok) throw r.status; return r.json(); })
    .then(all => { for (const p of posts) p.text += ' ' + clean(all[p.path] || ''); })
    .catch(() => { loading = null; });

  const show = () => {
    const words = clean(input.value).split(/\s+/).filter(Boolean);
    const tags = boxes.filter(b => b.checked).map(b => b.value);
    let n = 0;
    for (const p of posts) {
      const ok = words.every(w => p.text.includes(w)) && (!tags.length || tags.some(t => p.tags.includes(t)));
      p.el.hidden = !ok;
      n += ok;
    }
    list.hidden = !n;
    return { n, words, tags };
  };

  let run = 0;
  const update = async () => {
    const id = ++run, { words, tags } = show();
    if (btn) btn.firstElementChild.textContent = tags.length > 1 ? tags.length + ' tags' : tags[0] || 'tags';
    const url = new URL(location);
    url.search = '';
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    for (const t of tags) url.searchParams.append('tag', t);
    history.replaceState(history.state, '', url);
    if (words.length) await load();
    if (id !== run) return;
    const { n } = show();
    none.hidden = n > 0;
    found.textContent = words.length || tags.length ? n + (n === 1 ? ' blog' : ' blogs') + ' found' : '';
  };

  const open = on => { if (btn) { menu.hidden = !on; btn.setAttribute('aria-expanded', on); } };
  if (btn) {
    btn.addEventListener('click', () => open(menu.hidden));
    document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !btn.contains(e.target)) open(false); });
    form.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) open(false); });
    form.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); open(false); btn.focus(); } });
  }
  input.addEventListener('focus', load);
  form.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); update(); });
  none.querySelector('button').addEventListener('click', () => {
    input.value = '';
    for (const b of boxes) b.checked = false;
    update();
    input.focus();
  });

  const read = () => {
    const q = new URLSearchParams(location.search), tags = q.getAll('tag');
    input.value = q.get('q') || '';
    for (const b of boxes) b.checked = tags.includes(b.value);
    update();
  };
  read();
  addEventListener('pageshow', e => { if (e.persisted) read(); });
})();
